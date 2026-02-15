import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import Redis from 'ioredis';

@WebSocketGateway({ cors: { origin: true }, namespace: '/presence' })
@Injectable()
export class PresenceGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private redis: Redis;
  private userSockets = new Map<string, string>();

  constructor(private jwt: JwtService) {
    this.redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
  }

  async handleConnection(client: import('socket.io').Socket) {
    const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.replace('Bearer ', '');
    if (!token) {
      client.disconnect();
      return;
    }
    try {
      const payload = this.jwt.verify(token, { secret: process.env.JWT_SECRET || 'jwt-secret-change-in-production' });
      (client as unknown as { data: { userId: string } }).data.userId = payload.sub;
      this.userSockets.set(payload.sub, client.id);
      await this.redis.setex(`presence:${payload.sub}`, 300, 'online');
      this.server.emit('user_online', { userId: payload.sub });
    } catch {
      client.disconnect();
    }
  }

  async handleDisconnect(client: import('socket.io').Socket) {
    const userId = (client as unknown as { data: { userId?: string } }).data?.userId;
    if (userId) {
      this.userSockets.delete(userId);
      await this.redis.del(`presence:${userId}`);
      this.server.emit('user_offline', { userId });
    }
  }

  @SubscribeMessage('typing_start')
  handleTypingStart(
    @ConnectedSocket() client: import('socket.io').Socket,
    @MessageBody() data: { chatId: string },
  ) {
    const userId = (client as unknown as { data: { userId: string } }).data?.userId;
    if (userId) {
      this.redis.setex(`typing:${data.chatId}:${userId}`, 5, '1');
      this.server.emit('user_typing', { chatId: data.chatId, userId });
    }
  }

  @SubscribeMessage('typing_stop')
  handleTypingStop(
    @ConnectedSocket() client: import('socket.io').Socket,
    @MessageBody() data: { chatId: string },
  ) {
    const userId = (client as unknown as { data: { userId: string } }).data?.userId;
    if (userId) {
      this.redis.del(`typing:${data.chatId}:${userId}`);
      this.server.emit('user_stopped_typing', { chatId: data.chatId, userId });
    }
  }
}

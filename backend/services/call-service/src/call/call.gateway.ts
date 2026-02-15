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
import { v4 as uuidv4 } from 'uuid';

interface CallRoom {
  callId: string;
  callerId: string;
  calleeId: string;
  type: 'audio' | 'video';
}

@WebSocketGateway({ cors: { origin: true }, namespace: '/calls' })
@Injectable()
export class CallGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private userSockets = new Map<string, string>();
  private activeCalls = new Map<string, CallRoom>();

  constructor(private jwt: JwtService) {}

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
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: import('socket.io').Socket) {
    const userId = (client as unknown as { data: { userId?: string } }).data?.userId;
    if (userId) this.userSockets.delete(userId);
  }

  @SubscribeMessage('call')
  handleCall(
    @ConnectedSocket() client: import('socket.io').Socket,
    @MessageBody() data: { calleeId: string; type: 'audio' | 'video' },
  ) {
    const callerId = (client as unknown as { data: { userId: string } }).data?.userId;
    if (!callerId) return;
    const callId = uuidv4();
    this.activeCalls.set(callId, { callId, callerId, calleeId: data.calleeId, type: data.type });
    const calleeSocketId = this.userSockets.get(data.calleeId);
    if (calleeSocketId) {
      this.server.to(calleeSocketId).emit('incoming_call', { callId, callerId, type: data.type });
    }
    return { event: 'call_initiated', data: { callId } };
  }

  @SubscribeMessage('answer')
  handleAnswer(
    @ConnectedSocket() client: import('socket.io').Socket,
    @MessageBody() data: { callId: string; sdp: unknown },
  ) {
    const calleeId = (client as unknown as { data: { userId: string } }).data?.userId;
    const room = this.activeCalls.get(data.callId);
    if (!room || room.calleeId !== calleeId) return;
    const callerSocketId = this.userSockets.get(room.callerId);
    if (callerSocketId) this.server.to(callerSocketId).emit('answer', { callId: data.callId, sdp: data.sdp });
    return { event: 'answered', data: { callId: data.callId } };
  }

  @SubscribeMessage('offer')
  handleOffer(
    @ConnectedSocket() client: import('socket.io').Socket,
    @MessageBody() data: { callId: string; calleeId: string; sdp: unknown },
  ) {
    const calleeSocketId = this.userSockets.get(data.calleeId);
    if (calleeSocketId) this.server.to(calleeSocketId).emit('offer', { callId: data.callId, sdp: data.sdp });
  }

  @SubscribeMessage('ice-candidate')
  handleIce(
    @ConnectedSocket() client: import('socket.io').Socket,
    @MessageBody() data: { callId: string; targetId: string; candidate: unknown },
  ) {
    const targetSocketId = this.userSockets.get(data.targetId);
    if (targetSocketId) this.server.to(targetSocketId).emit('ice-candidate', { callId: data.callId, candidate: data.candidate });
  }

  @SubscribeMessage('hangup')
  handleHangup(
    @ConnectedSocket() client: import('socket.io').Socket,
    @MessageBody() data: { callId: string; targetId: string },
  ) {
    this.activeCalls.delete(data.callId);
    const targetSocketId = this.userSockets.get(data.targetId);
    if (targetSocketId) this.server.to(targetSocketId).emit('hangup', { callId: data.callId });
  }
}

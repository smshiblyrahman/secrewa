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
import { MessageService } from './message.service';
import { SendMessageDto } from './dto/send-message.dto';

@WebSocketGateway({
  cors: { origin: true, credentials: true },
  namespace: '/messages',
})
@Injectable()
export class MessageGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private userConnections = new Map<string, Set<string>>();

  constructor(private readonly messageService: MessageService) {}

  async handleConnection(client: import('socket.io').Socket) {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.replace('Bearer ', '');
      if (!token) {
        client.disconnect();
        return;
      }
      const user = await this.messageService.verifyToken(token);
      if (!user) {
        client.disconnect();
        return;
      }
      (client as unknown as { data: Record<string, unknown> }).data.userId = user.id;
      (client as unknown as { data: Record<string, unknown> }).data.user = user;
      this.addConnection(user.id, client.id);
      client.join(`user:${user.id}`);
      const chatIds = await this.messageService.getUserChatIds(user.id);
      chatIds.forEach((chatId) => client.join(`chat:${chatId}`));
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: import('socket.io').Socket) {
    const userId = (client as unknown as { data: { userId?: string } }).data?.userId;
    if (userId) {
      this.removeConnection(userId, client.id);
    }
  }

  @SubscribeMessage('send_message')
  async handleSendMessage(
    @ConnectedSocket() client: import('socket.io').Socket,
    @MessageBody() data: SendMessageDto,
  ) {
    const socketData = client as unknown as { data: { userId: string; user: { displayName?: string } } };
    const senderId = socketData.data?.userId;
    if (!senderId || !data.chatId || !data.encryptedContent) {
      return { event: 'message_error', data: { error: 'Invalid message', tempId: data.tempId } };
    }
    try {
      const message = await this.messageService.createMessage({
        ...data,
        senderId,
        senderName: socketData.data?.user?.displayName,
      });
      const participants = await this.messageService.getChatParticipants(data.chatId);
      const msgPayload = {
        message: {
          messageId: message.messageId,
          chatId: message.chatId,
          senderId: message.senderId,
          messageType: message.messageType,
          encryptedContent: message.encryptedContent,
          status: message.status,
          sentAt: message.sentAt,
          tempId: data.tempId,
          senderName: message.senderName,
        },
        chat: { id: data.chatId, type: 'private' },
      };
      for (const p of participants) {
        if (p.userId === senderId) continue;
        if (this.isConnected(p.userId)) {
          this.server.to(`user:${p.userId}`).emit('new_message', msgPayload);
          await this.messageService.updateMessageStatus(message.messageId, 'delivered', p.userId);
        }
      }
      return {
        event: 'message_sent',
        data: { tempId: data.tempId, messageId: message.messageId, sentAt: message.sentAt },
      };
    } catch (err) {
      return {
        event: 'message_error',
        data: { error: (err as Error).message, tempId: data.tempId },
      };
    }
  }

  @SubscribeMessage('typing_start')
  handleTypingStart(
    @ConnectedSocket() client: import('socket.io').Socket,
    @MessageBody() data: { chatId: string },
  ) {
    const socketData = client as unknown as { data: { userId: string; user: { displayName?: string } } };
    const userId = socketData.data?.userId;
    if (userId) {
      client.to(`chat:${data.chatId}`).emit('user_typing', {
        chatId: data.chatId,
        userId,
        userName: socketData.data?.user?.displayName,
      });
    }
  }

  @SubscribeMessage('typing_stop')
  handleTypingStop(
    @ConnectedSocket() client: import('socket.io').Socket,
    @MessageBody() data: { chatId: string },
  ) {
    const userId = (client as unknown as { data: { userId?: string } }).data?.userId;
    if (userId) {
      client.to(`chat:${data.chatId}`).emit('user_stopped_typing', { chatId: data.chatId, userId });
    }
  }

  @SubscribeMessage('mark_read')
  async handleMarkRead(
    @ConnectedSocket() client: import('socket.io').Socket,
    @MessageBody() data: { messageIds: string[]; chatId: string },
  ) {
    const userId = (client as unknown as { data: { userId?: string } }).data?.userId;
    if (!userId) return { event: 'mark_read_error', data: { error: 'Unauthorized' } };
    try {
      await this.messageService.markMessagesAsRead(data.messageIds, userId);
      await this.messageService.clearUnreadCount(userId, data.chatId);
      return { event: 'marked_read', data: { success: true } };
    } catch {
      return { event: 'mark_read_error', data: { error: 'Failed' } };
    }
  }

  @SubscribeMessage('join_chat')
  async handleJoinChat(
    @ConnectedSocket() client: import('socket.io').Socket,
    @MessageBody() data: { chatId: string },
  ) {
    const userId = (client as unknown as { data: { userId?: string } }).data?.userId;
    if (!userId) return { event: 'join_chat_error', data: { error: 'Unauthorized' } };
    const isMember = await this.messageService.isUserChatMember(userId, data.chatId);
    if (isMember) {
      client.join(`chat:${data.chatId}`);
      return { event: 'joined_chat', data: { chatId: data.chatId } };
    }
    return { event: 'join_chat_error', data: { error: 'Not a member' } };
  }

  private addConnection(userId: string, socketId: string) {
    if (!this.userConnections.has(userId)) this.userConnections.set(userId, new Set());
    this.userConnections.get(userId)!.add(socketId);
  }

  private removeConnection(userId: string, socketId: string) {
    const set = this.userConnections.get(userId);
    if (set) {
      set.delete(socketId);
      if (set.size === 0) this.userConnections.delete(userId);
    }
  }

  private isConnected(userId: string): boolean {
    return this.userConnections.has(userId) && this.userConnections.get(userId)!.size > 0;
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { MessageDocument } from './schemas/message.schema';
import { Chat } from './entities/chat.entity';
import { ChatParticipant } from './entities/chat-participant.entity';
import { SendMessageDto } from './dto/send-message.dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class MessageService {
  constructor(
    @InjectModel(MessageDocument.name)
    private messageModel: Model<MessageDocument>,
    @InjectRepository(Chat)
    private chatRepository: Repository<Chat>,
    @InjectRepository(ChatParticipant)
    private participantRepository: Repository<ChatParticipant>,
    private jwtService: JwtService,
  ) {}

  async verifyToken(token: string): Promise<{ id: string; displayName?: string } | null> {
    try {
      const payload = this.jwtService.verify(token, {
        secret: process.env.JWT_SECRET || 'jwt-secret-change-in-production',
      });
      return { id: payload.sub, displayName: payload.displayName };
    } catch {
      return null;
    }
  }

  async getUserChatIds(userId: string): Promise<string[]> {
    const participants = await this.participantRepository.find({
      where: { userId },
      select: ['chatId'],
    });
    return participants.map((p) => p.chatId);
  }

  async getChatParticipants(chatId: string): Promise<{ userId: string; chatType: string }[]> {
    const participants = await this.participantRepository.find({
      where: { chatId },
      relations: ['chat'],
    });
    return participants.map((p) => ({
      userId: p.userId,
      chatType: p.chat?.chatType || 'private',
    }));
  }

  async isUserChatMember(userId: string, chatId: string): Promise<boolean> {
    const p = await this.participantRepository.findOne({
      where: { userId, chatId },
    });
    return !!p;
  }

  async createMessage(
    data: SendMessageDto & { senderId: string; senderName?: string },
  ): Promise<MessageDocument> {
    const messageId = uuidv4();
    const doc = await this.messageModel.create({
      messageId,
      chatId: data.chatId,
      senderId: data.senderId,
      messageType: data.messageType || 'text',
      encryptedContent: data.encryptedContent,
      status: 'sent',
      sentAt: new Date(),
      tempId: data.tempId,
      replyToMessageId: data.replyToMessageId,
      senderName: data.senderName,
    });
    await this.chatRepository.update(data.chatId, { lastMessageAt: new Date() });
    return doc.toObject() as MessageDocument;
  }

  async getMessages(chatId: string, limit: number, before?: string) {
    const filter: Record<string, unknown> = { chatId };
    if (before) {
      const beforeMsg = await this.messageModel.findOne({ messageId: before });
      if (beforeMsg?.sentAt) filter['sentAt'] = { $lt: beforeMsg.sentAt };
    }
    const messages = await this.messageModel
      .find(filter)
      .sort({ sentAt: -1 })
      .limit(limit + 1)
      .lean();
    const hasMore = messages.length > limit;
    if (hasMore) messages.pop();
    return { messages: messages.reverse(), hasMore };
  }

  async getChats(userId: string) {
    const participants = await this.participantRepository.find({
      where: { userId },
      relations: ['chat'],
    });
    const chats = participants
      .filter((p) => p.chat)
      .map((p) => ({
        id: p.chat!.id,
        chatType: p.chat!.chatType,
        name: p.chat!.name,
        lastMessageAt: p.chat!.lastMessageAt,
      }))
      .sort((a, b) => {
        const tA = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
        const tB = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
        return tB - tA;
      });
    return chats;
  }

  async getOrCreatePrivateChat(userId1: string, userId2: string): Promise<Chat> {
    const user1Chats = await this.participantRepository.find({
      where: { userId: userId1 },
      select: ['chatId'],
    });
    const chatIds = user1Chats.map((p) => p.chatId);
    if (chatIds.length === 0) {
      return this.createPrivateChat(userId1, userId2);
    }
    const existing = await this.participantRepository
      .createQueryBuilder('p')
      .where('p.chatId IN (:...chatIds)', { chatIds })
      .andWhere('p.userId = :userId2', { userId2 })
      .getOne();
    if (existing) {
      const chat = await this.chatRepository.findOne({ where: { id: existing.chatId } });
          if (chat) return chat;
    }
    return this.createPrivateChat(userId1, userId2);
  }

  private async createPrivateChat(userId1: string, userId2: string): Promise<Chat> {
    const chat = this.chatRepository.create({
      chatType: 'private',
      createdBy: userId1,
    });
    await this.chatRepository.save(chat);
    await this.participantRepository.save([
      this.participantRepository.create({ chatId: chat.id, userId: userId1 }),
      this.participantRepository.create({ chatId: chat.id, userId: userId2 }),
    ]);
    return chat;
  }

  async updateMessageStatus(
    messageId: string,
    status: string,
    _userId?: string,
  ): Promise<void> {
    const update: Record<string, unknown> = { status };
    if (status === 'delivered') update['deliveredAt'] = new Date();
    if (status === 'read') update['readAt'] = new Date();
    await this.messageModel.updateOne({ messageId }, { $set: update });
  }

  async markMessagesAsRead(messageIds: string[], userId: string): Promise<void> {
    await this.messageModel.updateMany(
      { messageId: { $in: messageIds } },
      { $set: { status: 'read', readAt: new Date() } },
    );
  }

  async getMessagesByIds(messageIds: string[]) {
    return this.messageModel.find({ messageId: { $in: messageIds } }).lean();
  }

  async clearUnreadCount(_userId: string, _chatId: string): Promise<void> {
    // Could update chat_participants.unread_count
  }
}

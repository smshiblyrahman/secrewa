import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Chat } from './entities/chat.entity';
import { ChatParticipant } from './entities/chat-participant.entity';

@Injectable()
export class GroupService {
  constructor(
    @InjectRepository(Chat)
    private chatRepo: Repository<Chat>,
    @InjectRepository(ChatParticipant)
    private participantRepo: Repository<ChatParticipant>,
  ) {}

  async createGroup(userId: string, name: string, memberIds: string[]) {
    const chat = this.chatRepo.create({ chatType: 'group', name, createdBy: userId });
    await this.chatRepo.save(chat);
    await this.participantRepo.save(
      [
        { chatId: chat.id, userId, role: 'owner' },
        ...memberIds.map((id) => ({ chatId: chat.id, userId: id, role: 'member' })),
      ].map((p) => this.participantRepo.create(p)),
    );
    return { id: chat.id, name: chat.name, chatType: 'group' };
  }

  async getGroup(chatId: string) {
    const chat = await this.chatRepo.findOne({ where: { id: chatId } });
    if (!chat || chat.chatType !== 'group') throw new NotFoundException('Group not found');
    const participants = await this.participantRepo.find({ where: { chatId }, relations: [] });
    return { ...chat, participants };
  }

  async addMember(chatId: string, userId: string, newMemberId: string) {
    const p = await this.participantRepo.findOne({ where: { chatId, userId } });
    if (!p || (p.role !== 'owner' && p.role !== 'admin')) throw new NotFoundException('Forbidden');
    const existing = await this.participantRepo.findOne({ where: { chatId, userId: newMemberId } });
    if (existing) return this.getGroup(chatId);
    await this.participantRepo.save(this.participantRepo.create({ chatId, userId: newMemberId, role: 'member' }));
    return this.getGroup(chatId);
  }

  async removeMember(chatId: string, userId: string, memberIdToRemove: string) {
    const p = await this.participantRepo.findOne({ where: { chatId, userId } });
    if (!p) throw new NotFoundException('Not a member');
    if (userId !== memberIdToRemove && p.role !== 'owner' && p.role !== 'admin') throw new NotFoundException('Forbidden');
    await this.participantRepo.delete({ chatId, userId: memberIdToRemove });
    return { success: true };
  }

  async listMyGroups(userId: string) {
    const participants = await this.participantRepo.find({ where: { userId }, relations: ['chat'] });
    return participants.filter((p) => p.chat?.chatType === 'group').map((p) => ({ id: p.chatId, name: p.chat?.name }));
  }
}

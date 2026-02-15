import { Controller, Get, Post, Body, Query, UseGuards, Param } from '@nestjs/common';
import { MessageService } from './message.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';

@Controller('messages')
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  @Get('chats')
  @UseGuards(JwtAuthGuard)
  getChats(@CurrentUser('id') userId: string) {
    return this.messageService.getChats(userId);
  }

  @Get('chats/private/:otherUserId')
  @UseGuards(JwtAuthGuard)
  async getOrCreatePrivateChat(
    @CurrentUser('id') userId: string,
    @Param('otherUserId') otherUserId: string,
  ) {
    const chat = await this.messageService.getOrCreatePrivateChat(userId, otherUserId);
    return { id: chat.id, chatType: chat.chatType };
  }

  @Get('chats/:chatId/messages')
  @UseGuards(JwtAuthGuard)
  async getMessages(
    @CurrentUser('id') userId: string,
    @Param('chatId') chatId: string,
    @Query('limit') limit?: string,
    @Query('before') before?: string,
  ) {
    const isMember = await this.messageService.isUserChatMember(userId, chatId);
    if (!isMember) return { messages: [], hasMore: false };
    const lim = Math.min(parseInt(limit || '50', 10) || 50, 100);
    return this.messageService.getMessages(chatId, lim, before);
  }
}

import { Body, Controller, Get, Param, Post, Delete, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, CurrentUser } from '@securewa/common';
import { GroupService } from './group.service';

@Controller('groups')
@UseGuards(JwtAuthGuard)
export class GroupController {
  constructor(private readonly groupService: GroupService) {}

  @Post()
  create(@CurrentUser('id') userId: string, @Body() body: { name: string; memberIds: string[] }) {
    return this.groupService.createGroup(userId, body.name, body.memberIds || []);
  }

  @Get()
  listMyGroups(@CurrentUser('id') userId: string) {
    return this.groupService.listMyGroups(userId);
  }

  @Get(':chatId')
  getGroup(@Param('chatId') chatId: string) {
    return this.groupService.getGroup(chatId);
  }

  @Post(':chatId/members')
  addMember(
    @CurrentUser('id') userId: string,
    @Param('chatId') chatId: string,
    @Body('userId') newMemberId: string,
  ) {
    return this.groupService.addMember(chatId, userId, newMemberId);
  }

  @Delete(':chatId/members/:memberId')
  removeMember(
    @CurrentUser('id') userId: string,
    @Param('chatId') chatId: string,
    @Param('memberId') memberIdToRemove: string,
  ) {
    return this.groupService.removeMember(chatId, userId, memberIdToRemove);
  }
}

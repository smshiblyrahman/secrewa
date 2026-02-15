import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, CurrentUser } from '@securewa/common';
import { UserService } from './user.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('me')
  getProfile(@CurrentUser('id') userId: string) {
    return this.userService.getProfile(userId);
  }

  @Get('me/profile')
  getProfileAlias(@CurrentUser('id') userId: string) {
    return this.userService.getProfile(userId);
  }

  @Post('me')
  updateProfile(@CurrentUser('id') userId: string, @Body() dto: UpdateProfileDto) {
    return this.userService.updateProfile(userId, dto);
  }

  @Get('contacts')
  getContacts(@CurrentUser('id') userId: string) {
    return this.userService.getContacts(userId);
  }

  @Post('contacts')
  addContact(
    @CurrentUser('id') userId: string,
    @Body('contactUserId') contactUserId: string,
    @Body('nickname') nickname?: string,
  ) {
    return this.userService.addContact(userId, contactUserId, nickname);
  }

  @Get('search')
  search(@Query('q') q: string, @Query('limit') limit?: string) {
    return this.userService.searchUsers(q || '', limit ? parseInt(limit, 10) : 20);
  }

  @Get(':id')
  getUser(@Param('id') id: string) {
    return this.userService.getUserById(id);
  }
}

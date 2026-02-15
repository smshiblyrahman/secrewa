import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, CurrentUser } from '@securewa/common';
import { SearchService } from './search.service';

@Controller('search')
@UseGuards(JwtAuthGuard)
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get('messages')
  searchMessages(
    @CurrentUser('id') userId: string,
    @Query('chatId') chatId: string,
    @Query('q') q: string,
    @Query('limit') limit?: string,
  ) {
    return this.searchService.searchMessages(chatId, q || '', userId, limit ? parseInt(limit, 10) : 20);
  }

  @Get('users')
  searchUsers(@Query('q') q: string, @Query('limit') limit?: string) {
    return this.searchService.searchUsers(q || '', limit ? parseInt(limit, 10) : 20);
  }
}

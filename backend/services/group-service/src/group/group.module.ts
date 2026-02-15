import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Chat } from './entities/chat.entity';
import { ChatParticipant } from './entities/chat-participant.entity';
import { GroupController } from './group.controller';
import { GroupService } from './group.service';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [
    TypeOrmModule.forFeature([Chat, ChatParticipant]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
  ],
  controllers: [GroupController],
  providers: [GroupService, JwtStrategy],
})
export class GroupModule {}

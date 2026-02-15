import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [PassportModule.register({ defaultStrategy: 'jwt' })],
  controllers: [SearchController],
  providers: [SearchService, JwtStrategy],
})
export class SearchModule {}

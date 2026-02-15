import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PresenceModule } from './presence/presence.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'jwt-secret-change-in-production',
      signOptions: { expiresIn: '15m' },
    }),
    PresenceModule,
  ],
})
export class AppModule {}

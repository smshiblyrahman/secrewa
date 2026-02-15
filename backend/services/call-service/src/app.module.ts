import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { CallModule } from './call/call.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'jwt-secret-change-in-production',
      signOptions: { expiresIn: '15m' },
    }),
    CallModule,
  ],
})
export class AppModule {}

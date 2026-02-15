import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Session } from './entities/session.entity';

interface CreateSessionDto {
  userId: string;
  deviceId: string;
  deviceInfo?: string;
  refreshToken: string;
}

@Injectable()
export class SessionService {
  constructor(
    @InjectRepository(Session)
    private sessionRepository: Repository<Session>,
  ) {}

  async createSession(data: CreateSessionDto): Promise<Session> {
    let session = await this.sessionRepository.findOne({
      where: { userId: data.userId, deviceId: data.deviceId },
    });
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    if (session) {
      session.refreshToken = data.refreshToken;
      session.expiresAt = expiresAt;
      session.lastActivityAt = new Date();
    } else {
      session = this.sessionRepository.create({
        ...data,
        expiresAt,
        deviceInfo: data.deviceInfo ? JSON.parse(data.deviceInfo) : null,
      });
    }
    return this.sessionRepository.save(session);
  }

  async getSession(userId: string, deviceId: string): Promise<Session | null> {
    return this.sessionRepository.findOne({
      where: { userId, deviceId },
    });
  }

  async deleteSession(userId: string, deviceId: string): Promise<void> {
    await this.sessionRepository.delete({ userId, deviceId });
  }
}

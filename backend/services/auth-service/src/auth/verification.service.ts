import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan, IsNull } from 'typeorm';
import { VerificationCode } from './entities/verification-code.entity';
import * as crypto from 'crypto';

@Injectable()
export class VerificationService {
  constructor(
    @InjectRepository(VerificationCode)
    private verificationRepository: Repository<VerificationCode>,
  ) {}

  async storeCode(phoneNumber: string, code: string, ttlSeconds: number): Promise<void> {
    const expiresAt = new Date(Date.now() + ttlSeconds * 1000);
    const verification = this.verificationRepository.create({
      phoneNumber,
      code,
      expiresAt,
      attempts: 0,
    });
    await this.verificationRepository.save(verification);
  }

  async sendCode(phoneNumber: string, code: string): Promise<void> {
    // Dev: log to console instead of SMS
    console.log(`[SecureWA] Verification code for ${phoneNumber}: ${code} (valid 10 min)`);
    // Production: integrate Twilio
    // await this.twilioClient.messages.create({ body: `Your SecureWA code: ${code}`, from: ..., to: phoneNumber });
  }

  async verifyCode(phoneNumber: string, code: string): Promise<boolean> {
    const verification = await this.verificationRepository.findOne({
      where: {
        phoneNumber,
        code,
        verifiedAt: IsNull(),
        expiresAt: MoreThan(new Date()),
      },
      order: { createdAt: 'DESC' },
    });
    if (!verification) return false;
    if (verification.attempts >= 5) return false;
    verification.attempts += 1;
    await this.verificationRepository.save(verification);
    return verification.code === code;
  }

  async markCodeAsUsed(phoneNumber: string): Promise<void> {
    await this.verificationRepository.update(
      { phoneNumber },
      { verifiedAt: new Date() },
    );
  }

  async createAndSendCode(phoneNumber: string): Promise<{ success: boolean; expiresIn: number }> {
    const code = crypto.randomInt(100000, 999999).toString();
    const ttl = 600;
    await this.storeCode(phoneNumber, code, ttl);
    await this.sendCode(phoneNumber, code);
    return { success: true, expiresIn: ttl };
  }
}

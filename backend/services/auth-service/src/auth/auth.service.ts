import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { VerificationService } from './verification.service';
import { SessionService } from './session.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    private verificationService: VerificationService,
    private sessionService: SessionService,
  ) {}

  async sendVerificationCode(phoneNumber: string): Promise<{ success: boolean; expiresIn: number }> {
    return this.verificationService.createAndSendCode(phoneNumber);
  }

  async register(
    registerDto: RegisterDto,
  ): Promise<{ user: User; accessToken: string; refreshToken: string }> {
    const isValid = await this.verificationService.verifyCode(
      registerDto.phoneNumber,
      registerDto.verificationCode,
    );
    if (!isValid) throw new BadRequestException('Invalid or expired verification code');

    const existingUser = await this.userRepository.findOne({
      where: { phoneNumber: registerDto.phoneNumber },
    });
    if (existingUser) throw new ConflictException('User already exists');

    if (registerDto.username) {
      const existingUsername = await this.userRepository.findOne({
        where: { username: registerDto.username },
      });
      if (existingUsername) throw new ConflictException('Username already taken');
    }

    const user = this.userRepository.create({
      phoneNumber: registerDto.phoneNumber,
      countryCode: registerDto.countryCode,
      displayName: registerDto.displayName,
      username: registerDto.username,
      publicKey: registerDto.publicKey,
      isVerified: true,
      status: 'active',
    });
    await this.userRepository.save(user);

    const { accessToken, refreshToken } = await this.generateTokens(user.id, registerDto.deviceId);
    await this.sessionService.createSession({
      userId: user.id,
      deviceId: registerDto.deviceId,
      deviceInfo: registerDto.deviceInfo,
      refreshToken,
    });
    await this.verificationService.markCodeAsUsed(registerDto.phoneNumber);

    return { user, accessToken, refreshToken };
  }

  async login(
    loginDto: LoginDto,
  ): Promise<{ user: User; accessToken: string; refreshToken: string }> {
    const isValid = await this.verificationService.verifyCode(
      loginDto.phoneNumber,
      loginDto.verificationCode,
    );
    if (!isValid) throw new UnauthorizedException('Invalid verification code');

    const user = await this.userRepository.findOne({
      where: { phoneNumber: loginDto.phoneNumber },
    });
    if (!user) throw new UnauthorizedException('User not found');
    if (user.status !== 'active') throw new UnauthorizedException('Account is suspended or deleted');

    const { accessToken, refreshToken } = await this.generateTokens(user.id, loginDto.deviceId);
    await this.sessionService.createSession({
      userId: user.id,
      deviceId: loginDto.deviceId,
      deviceInfo: loginDto.deviceInfo,
      refreshToken,
    });
    user.lastSeenAt = new Date();
    await this.userRepository.save(user);
    await this.verificationService.markCodeAsUsed(loginDto.phoneNumber);

    return { user, accessToken, refreshToken };
  }

  async refreshTokens(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || 'refresh-secret-change-in-production',
      });
      const session = await this.sessionService.getSession(payload.sub, payload.deviceId);
      if (!session || session.refreshToken !== refreshToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }
      return this.generateTokens(payload.sub, payload.deviceId);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string, deviceId: string): Promise<{ success: boolean }> {
    await this.sessionService.deleteSession(userId, deviceId);
    return { success: true };
  }

  private async generateTokens(
    userId: string,
    deviceId: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = { sub: userId, deviceId };
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_SECRET || 'jwt-secret-change-in-production',
        expiresIn: '15m',
      }),
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_REFRESH_SECRET || 'refresh-secret-change-in-production',
        expiresIn: '30d',
      }),
    ]);
    return { accessToken, refreshToken };
  }

  async validateUser(userId: string): Promise<User | null> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    return user?.status === 'active' ? user : null;
  }
}

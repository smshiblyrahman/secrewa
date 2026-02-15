import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { Contact } from './entities/contact.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Contact)
    private contactRepository: Repository<Contact>,
  ) {}

  async getProfile(userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    const { publicKey, ...profile } = user;
    return profile;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    if (dto.username && dto.username !== user.username) {
      const existing = await this.userRepository.findOne({ where: { username: dto.username } });
      if (existing) throw new NotFoundException('Username already taken');
    }
    Object.assign(user, dto);
    await this.userRepository.save(user);
    const { publicKey, ...profile } = user;
    return profile;
  }

  async getContacts(userId: string) {
    const contacts = await this.contactRepository.find({
      where: { userId },
      relations: ['contactUser'],
      order: { createdAt: 'DESC' },
    });
    return contacts.map((c) => ({
      id: c.id,
      contactUserId: c.contactUserId,
      nickname: c.nickname,
      isBlocked: c.isBlocked,
      isFavorite: c.isFavorite,
      user: c.contactUser
        ? {
            id: c.contactUser.id,
            displayName: c.contactUser.displayName,
            username: c.contactUser.username,
            profilePhotoUrl: c.contactUser.profilePhotoUrl,
            lastSeenAt: c.contactUser.lastSeenAt,
          }
        : null,
    }));
  }

  async addContact(userId: string, contactUserId: string, nickname?: string) {
    if (userId === contactUserId) throw new NotFoundException('Cannot add yourself');
    const contactUser = await this.userRepository.findOne({ where: { id: contactUserId } });
    if (!contactUser) throw new NotFoundException('User not found');
    let contact = await this.contactRepository.findOne({
      where: { userId, contactUserId },
    });
    if (contact) return this.getContacts(userId);
    contact = this.contactRepository.create({
      userId,
      contactUserId,
      nickname,
    });
    await this.contactRepository.save(contact);
    return this.getContacts(userId);
  }

  async searchUsers(query: string, limit = 20) {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const users = await this.userRepository
      .createQueryBuilder('u')
      .where('u.status = :status', { status: 'active' })
      .andWhere(
        '(LOWER(u.display_name) LIKE :q OR LOWER(u.username) LIKE :q OR u.phone_number LIKE :q)',
        { q: `%${q}%` },
      )
      .select([
        'u.id',
        'u.displayName',
        'u.username',
        'u.profilePhotoUrl',
        'u.lastSeenAt',
      ])
      .limit(limit)
      .getMany();
    return users;
  }

  async getUserById(id: string) {
    const user = await this.userRepository.findOne({
      where: { id, status: 'active' },
      select: ['id', 'displayName', 'username', 'profilePhotoUrl', 'bio', 'lastSeenAt'],
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
}

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  @Index()
  phoneNumber: string;

  @Column()
  countryCode: string;

  @Column({ unique: true, nullable: true })
  @Index()
  username?: string;

  @Column()
  displayName: string;

  @Column({ nullable: true })
  bio?: string;

  @Column({ nullable: true })
  profilePhotoUrl?: string;

  @Column({ nullable: true })
  profilePhotoThumbnailUrl?: string;

  @Column({ type: 'text' })
  publicKey: string;

  @Column({ default: 'active' })
  @Index()
  status: string;

  @Column({ default: false })
  isVerified: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  lastSeenAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  deletedAt?: Date;
}

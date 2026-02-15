export enum UserStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  DELETED = 'deleted',
}

export interface IUser {
  id: string;
  phoneNumber: string;
  username?: string;
  displayName: string;
  bio?: string;
  profilePhotoUrl?: string;
  publicKey: string;
  status: UserStatus;
  lastSeenAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IJwtPayload {
  sub: string;
  phoneNumber: string;
  deviceId: string;
  iat: number;
  exp: number;
}

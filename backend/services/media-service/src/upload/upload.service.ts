import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';
import { v4 as uuidv4 } from 'uuid';

const BUCKET = 'securewa-media';

@Injectable()
export class UploadService {
  private client: Minio.Client;
  private bucket: string = BUCKET;

  constructor(private config: ConfigService) {
    this.client = new Minio.Client({
      endPoint: this.config.get('MINIO_ENDPOINT', 'localhost'),
      port: parseInt(this.config.get('MINIO_PORT', '9000'), 10),
      useSSL: this.config.get('MINIO_USE_SSL', 'false') === 'true',
      accessKey: this.config.get('MINIO_ACCESS_KEY', 'securewa'),
      secretKey: this.config.get('MINIO_SECRET_KEY', 'securewa_dev_pass'),
    });
    this.ensureBucket();
  }

  private async ensureBucket() {
    try {
      await this.client.bucketExists(this.bucket);
    } catch {
      await this.client.makeBucket(this.bucket);
    }
  }

  async upload(
    userId: string,
    file: Express.Multer.File,
    folder: string = 'uploads',
  ): Promise<{ fileId: string; url: string }> {
    const ext = file.originalname?.split('.').pop() || 'bin';
    const fileId = `${folder}/${userId}/${uuidv4()}.${ext}`;
    await this.client.putObject(this.bucket, fileId, file.buffer, file.size, {
      'Content-Type': file.mimetype,
    });
    const url = await this.getPresignedUrl(fileId);
    return { fileId, url };
  }

  async getPresignedUrl(fileId: string, expirySeconds = 3600): Promise<string> {
    return this.client.presignedGetObject(this.bucket, fileId, expirySeconds);
  }

  async delete(fileId: string): Promise<void> {
    await this.client.removeObject(this.bucket, fileId);
  }
}

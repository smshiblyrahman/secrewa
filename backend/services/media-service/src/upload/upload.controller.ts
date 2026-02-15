import { Body, Controller, Delete, Get, Param, Post, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadedFile } from '@nestjs/common';
import { JwtAuthGuard, CurrentUser } from '@securewa/common';
import { UploadService } from './upload.service';

@Controller('media')
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @CurrentUser('id') userId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('folder') folder?: string,
  ) {
    if (!file) throw new Error('No file');
    return this.uploadService.upload(userId, file, folder || 'uploads');
  }

  @Get('url/:fileId')
  async getUrl(@Param('fileId') fileId: string) {
    const url = await this.uploadService.getPresignedUrl(fileId);
    return { url };
  }

  @Delete(':fileId')
  async delete(@Param('fileId') fileId: string) {
    await this.uploadService.delete(fileId);
    return { success: true };
  }
}

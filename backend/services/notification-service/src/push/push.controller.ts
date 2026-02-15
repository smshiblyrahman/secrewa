import { Body, Controller, Get, Post } from '@nestjs/common';
import { PushService } from './push.service';

@Controller('notifications')
export class PushController {
  constructor(private readonly pushService: PushService) {}

  @Get('vapid-public-key')
  getVapidPublicKey() {
    return { key: process.env.VAPID_PUBLIC_KEY || '' };
  }

  @Post('subscribe')
  async subscribe(@Body() body: { subscription: unknown; userId?: string }) {
    return { success: true };
  }

  @Post('send')
  async send(
    @Body() body: { subscription: unknown; title: string; body?: string; data?: Record<string, string> },
  ) {
    return this.pushService.send(body.subscription as import('web-push').PushSubscription, {
      title: body.title,
      body: body.body,
      data: body.data,
    });
  }
}

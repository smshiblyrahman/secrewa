import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as webpush from 'web-push';

@Injectable()
export class PushService {
  constructor(private config: ConfigService) {
    const vapidPublic = this.config.get('VAPID_PUBLIC_KEY');
    const vapidPrivate = this.config.get('VAPID_PRIVATE_KEY');
    if (vapidPublic && vapidPrivate) {
      webpush.setVapidDetails('mailto:securewa@example.com', vapidPublic, vapidPrivate);
    }
  }

  async send(subscription: webpush.PushSubscription, payload: { title: string; body?: string; data?: Record<string, string> }) {
    try {
      await webpush.sendNotification(subscription, JSON.stringify(payload));
      return { success: true };
    } catch (e) {
      return { success: false, error: (e as Error).message };
    }
  }
}

import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { CHANNEL_READ, type ChannelRead } from '../messaging/message-events.js';
import { NotificationService } from './notification-service.js';

// REQ-NOTIF-05 AC5: reading in the channel reads its inbox items (P2-A4.2 #104 emits this).
@Injectable()
export class InboxListener {
  private readonly logger = new Logger('InboxListener');

  constructor(private readonly notifications: NotificationService) {}

  @OnEvent(CHANNEL_READ, { promisify: true })
  async read({ userId, channelId, messageId }: ChannelRead) {
    try {
      await this.notifications.markReadByMessage(userId, channelId, messageId);
    } catch (err) {
      this.logger.error(`inbox read ${channelId}/${messageId}`, err);
    }
  }
}

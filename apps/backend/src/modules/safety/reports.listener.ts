import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  MESSAGES_REMOVED,
  type MessagesRemoved,
} from '../messaging/message-events.js';
import { ReportsService } from './reports.service.js';

// REQ-SAFE-01 (CR-18 #6): a reported message deleted by a moderator closes its reports. The
// delete is done already; a failure here is logged, never a 500 for it.
@Injectable()
export class ReportsListener {
  private readonly logger = new Logger(ReportsListener.name);

  constructor(private readonly reports: ReportsService) {}

  @OnEvent(MESSAGES_REMOVED, { promisify: true })
  async removed({ actorId, messageIds }: MessagesRemoved) {
    await this.reports
      .closeDeleted(actorId, messageIds)
      .catch((err: unknown) => this.logger.error('close reports', err));
  }
}

import { Body, Controller, Get, HttpCode, Post, Query } from '@nestjs/common';
import {
  ListNotificationsQuery,
  MarkNotificationsReadRequest,
  NotificationRoutes,
} from '@nezfocus/shared';
import { ZodValidationPipe } from '../../common/zod-validation.pipe.js';
import { CurrentUser, type AuthUser } from '../auth/auth.decorators.js';
import { InboxService } from './inbox.js';

// SRS 5.3 Notify (REQ-NOTIF-05).
@Controller()
export class InboxController {
  constructor(private readonly inbox: InboxService) {}

  @Get(NotificationRoutes.list)
  list(
    @Query(new ZodValidationPipe(ListNotificationsQuery))
    query: ListNotificationsQuery,
    @CurrentUser() user: AuthUser,
  ) {
    return this.inbox.page(
      user.userId,
      query.before === undefined ? undefined : BigInt(query.before),
    );
  }

  @Post(NotificationRoutes.read)
  @HttpCode(204)
  async read(
    @Body(new ZodValidationPipe(MarkNotificationsReadRequest))
    body: MarkNotificationsReadRequest,
    @CurrentUser() user: AuthUser,
  ) {
    await this.inbox.markRead(user.userId, body);
  }
}

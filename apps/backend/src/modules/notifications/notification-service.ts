import { Injectable } from '@nestjs/common';
import { NotificationData, type NotificationType } from '@nezfocus/shared';
import { Clock } from '../../common/clock.js';
import { SnowflakeGenerator } from '../../common/snowflake.js';
import { EventPublisher } from '../gateway/event-publisher.js';
import {
  NotificationsRepository,
  type NotificationSource,
} from './notifications.repository.js';
import { InboxService } from './inbox.js';
import { PushDispatcher } from './push-service.js';

export type { NotificationSource };

export type CreateNotificationOptions = {
  task_id?: bigint; // task_* items (SRS 8.2), removed with deleteBySource({ task_id })
  read?: boolean; // REQ-NOTIF-05: kick / ban while the app is open
};

// REQ-NOTIF-05. Owner: notifications (B). Other modules inject this (WORKFLOW 4.3).
// REQ-NOTIF-02, CR-28 #36: create also pushes, for the types in PushDispatcher's ITEM_PUSH.
export abstract class NotificationService {
  // null = skipped: data.actor_id is the recipient, or a mention / reply for this message exists.
  // Types without actor_id (task_assigned self-claim, AC9) are filtered by the caller.
  abstract create<T extends NotificationType>(
    userId: bigint,
    type: T,
    data: NotificationData<T>,
    opts?: CreateNotificationOptions,
  ): Promise<bigint | null>;
  // Source gone (message / task deleted, request declined or cancelled) → NOTIFICATION_DELETE.
  abstract deleteBySource(source: NotificationSource): Promise<void>;
  // REQ-NOTIF-05 AC5: I read up to upToMessageId in the channel (MESSAGE_ACK, CHANNEL_READ) →
  // my mention / reply items there turn read, NOTIFICATION_READ {ids}. Never the other way (CR-21).
  abstract markReadByMessage(
    userId: bigint,
    channelId: bigint,
    upToMessageId: bigint,
  ): Promise<void>;
}

@Injectable()
export class DbNotificationService extends NotificationService {
  constructor(
    private readonly repo: NotificationsRepository,
    private readonly events: EventPublisher,
    private readonly ids: SnowflakeGenerator,
    private readonly clock: Clock,
    private readonly push: PushDispatcher,
    private readonly inbox: InboxService,
  ) {
    super();
  }

  async create<T extends NotificationType>(
    userId: bigint,
    type: T,
    data: NotificationData<T>,
    opts: CreateNotificationOptions = {},
  ) {
    const parsed = NotificationData[type].parse(data) as Record<
      string,
      unknown
    >;
    if (parsed.actor_id === String(userId)) return null;
    const row = await this.repo.insert({
      id: this.ids.next(),
      userId,
      type,
      data: parsed,
      taskId: opts.task_id ?? null,
      readAt: opts.read ? this.clock.now() : null,
    });
    if (!row) return null;
    // AC1: the row ready to show, like the list (names, channel, preview).
    const [item] = await this.inbox.items(userId, [row]);
    await this.events.toUser(userId, 'NOTIFICATION_CREATE', item!);
    // Not awaited: a friend request's 201 does not wait for FCM; forItem never throws.
    void this.push.forItem(userId, row.id, type, parsed as NotificationData<T>);
    return row.id;
  }

  async deleteBySource(source: NotificationSource) {
    const byUser = new Map<bigint, string[]>();
    for (const { id, userId } of await this.repo.deleteBySource(source))
      byUser.set(userId, [...(byUser.get(userId) ?? []), String(id)]);
    for (const [userId, ids] of byUser)
      await this.events.toUser(userId, 'NOTIFICATION_DELETE', { ids });
  }

  async markReadByMessage(
    userId: bigint,
    channelId: bigint,
    upToMessageId: bigint,
  ) {
    const ids = await this.repo.markReadByMessage(
      userId,
      channelId,
      upToMessageId,
      this.clock.now(),
    );
    if (ids.length)
      await this.events.toUser(userId, 'NOTIFICATION_READ', {
        ids: ids.map(String),
      });
  }
}

import { Inject, Injectable } from '@nestjs/common';
import {
  and,
  desc,
  eq,
  inArray,
  isNull,
  lt,
  lte,
  sql,
  type SQL,
} from 'drizzle-orm';
import { DB, type Db } from '../../db/db.module.js';
import { notifications, type NotificationRow } from './notifications.schema.js';

// A friend request has no id of its own (SRS 8.2 friendships: one row per pair).
export type NotificationSource =
  | { message_id: bigint }
  | { task_id: bigint }
  | { friend_request: { from_user_id: bigint; to_user_id: bigint } };

@Injectable()
export class NotificationsRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  // undefined = this person already has an item for that message.
  async insert(
    row: Omit<NotificationRow, 'createdAt'>,
  ): Promise<NotificationRow | undefined> {
    const [created] = await this.db
      .insert(notifications)
      .values(row)
      .onConflictDoNothing()
      .returning();
    return created;
  }

  // Newest first; before = an id of the previous page.
  page(userId: bigint, before: bigint | undefined, limit: number) {
    return this.db
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, userId),
          before === undefined ? undefined : lt(notifications.id, before),
        ),
      )
      .orderBy(desc(notifications.id))
      .limit(limit);
  }

  unread(userId: bigint) {
    return this.db
      .select()
      .from(notifications)
      .where(
        and(eq(notifications.userId, userId), isNull(notifications.readAt)),
      );
  }

  // How many of ids are userId's.
  async owned(userId: bigint, ids: bigint[]) {
    const rows = await this.db
      .select({ id: notifications.id })
      .from(notifications)
      .where(
        and(eq(notifications.userId, userId), inArray(notifications.id, ids)),
      );
    return rows.length;
  }

  async markRead(userId: bigint, ids: bigint[], at: Date) {
    await this.db
      .update(notifications)
      .set({ readAt: at })
      .where(
        and(
          eq(notifications.userId, userId),
          inArray(notifications.id, ids),
          isNull(notifications.readAt),
        ),
      );
  }

  // REQ-NOTIF-05 AC7: up to beforeId only; an item that arrived meanwhile stays unread.
  async markAllRead(userId: bigint, beforeId: bigint, at: Date) {
    await this.db
      .update(notifications)
      .set({ readAt: at })
      .where(
        and(
          eq(notifications.userId, userId),
          lte(notifications.id, beforeId),
          isNull(notifications.readAt),
        ),
      );
  }

  // REQ-NOTIF-05 "Lưu giữ": items older than cutoff.
  async purgeBefore(cutoff: Date) {
    const gone = await this.db
      .delete(notifications)
      .where(lt(notifications.createdAt, cutoff))
      .returning({ id: notifications.id });
    return gone.length;
  }

  // REQ-NOTIF-05 AC5: the unread mention / reply items of messages up to upTo in the channel.
  async markReadByMessage(
    userId: bigint,
    channelId: bigint,
    upTo: bigint,
    at: Date,
  ) {
    const rows = await this.db
      .update(notifications)
      .set({ readAt: at })
      .where(
        and(
          eq(notifications.userId, userId),
          isNull(notifications.readAt),
          sql`${notifications.type} IN ('mention', 'reply')`,
          sql`${notifications.data}->>'channel_id' = ${String(channelId)}`,
          sql`(${notifications.data}->>'message_id')::bigint <= ${upTo}`,
        ),
      )
      .returning({ id: notifications.id });
    return rows.map((r) => r.id);
  }

  deleteBySource(source: NotificationSource) {
    return this.db
      .delete(notifications)
      .where(where(source))
      .returning({ id: notifications.id, userId: notifications.userId });
  }
}

const where = (source: NotificationSource): SQL | undefined => {
  if ('message_id' in source)
    // Literal IN, matching the partial index uq_notifications_message.
    return sql`${notifications.type} IN ('mention', 'reply') AND ${notifications.data}->>'message_id' = ${String(source.message_id)}`;
  if ('task_id' in source) return eq(notifications.taskId, source.task_id);
  const { from_user_id, to_user_id } = source.friend_request;
  return and(
    eq(notifications.userId, to_user_id),
    eq(notifications.type, 'friend_request'),
    sql`${notifications.data}->>'actor_id' = ${String(from_user_id)}`,
  );
};

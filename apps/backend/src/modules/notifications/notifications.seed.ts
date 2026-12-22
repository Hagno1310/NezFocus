import {
  messageTypeCode,
  NotificationData,
  type NotificationType,
  type TaskReminderWindow,
} from '@nezfocus/shared';
import {
  and,
  arrayContains,
  eq,
  isNotNull,
  isNull,
  min,
  ne,
  or,
} from 'drizzle-orm';
import { SnowflakeGenerator } from '../../common/snowflake.js';
import type { SeedContext } from '../../db/seed.js';
import { channelRecipients } from '../channels/dm.schema.js';
import { FriendshipStatus, friendships } from '../friends/friends.schema.js';
import { messages } from '../messaging/messages.schema.js';
import { reportTargets } from '../safety/reports.schema.js';
import { channels, servers } from '../servers/servers.schema.js';
import {
  taskAssignees,
  tasks,
  TaskStatusCode,
} from '../study/tasks/tasks.schema.js';
import { users } from '../users/users.schema.js';
import { notifications } from './notifications.schema.js';

const HOUR_MS = 3_600_000;
const WINDOWS: [
  TaskReminderWindow,
  number,
  'reminded24hAt' | 'reminded2hAt',
][] = [
  ['24h', 24 * HOUR_MS, 'reminded24hAt'],
  ['2h', 2 * HOUR_MS, 'reminded2hAt'],
];
const REMINDERS_BACK_MS = 3 * 24 * HOUR_MS;

type Item = {
  at: Date;
  type: NotificationType;
  data: Record<string, unknown>;
  taskId?: bigint;
  read: boolean;
};

// 06 › Hộp thư mẫu của An (#305): one item per source the other seeds made, at the source's own
// time, so nothing points at a message or a task newer than itself. Runs last. An's inbox with
// anything in it is left alone, so reruns add nothing.
export async function seedNotifications({ db, now }: SeedContext) {
  const [an] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, 'an.nguyen'));
  if (!an) return console.warn('notifications: no an.nguyen, skipped');
  const [taken] = await db
    .select({ id: notifications.id })
    .from(notifications)
    .where(eq(notifications.userId, an.id))
    .limit(1);
  if (taken) return console.log('notifications: An has items already');

  const items: Item[] = [
    ...(await mentions(db, an.id, now)),
    ...(await friendRequests(db, an.id)),
    ...(await missedCalls(db, an.id)),
    ...(await taskItems(db, an.id, now)),
    ...(await reportsPending(db, an.id)),
  ];
  if (!items.length) return console.log('notifications: nothing to point at');
  // The inbox pages by id: the id carries the item's time, like the sample messages.
  await db.insert(notifications).values(
    items.map((i) => ({
      id: new SnowflakeGenerator(3, () => i.at.getTime()).next(),
      userId: an.id,
      type: i.type,
      data: NotificationData[i.type].parse(i.data) as Record<string, unknown>,
      taskId: i.taskId ?? null,
      readAt: i.read ? i.at : null,
      createdAt: i.at,
    })),
  );
  console.log(
    `notifications: ${items.length} for an.nguyen (${items.filter((i) => !i.read).length} unread)`,
  );
}

type Db = SeedContext['db'];

// REQ-MSG-03: a message that mentions An; the ones from the last day are still unread.
async function mentions(db: Db, an: bigint, now: Date): Promise<Item[]> {
  const rows = await db
    .select({
      id: messages.id,
      authorId: messages.authorId,
      channelId: messages.channelId,
      serverId: channels.serverId,
      at: messages.createdAt,
    })
    .from(messages)
    .innerJoin(channels, eq(channels.id, messages.channelId))
    .where(
      and(
        arrayContains(messages.mentionUserIds, [an]),
        ne(messages.authorId, an),
        isNull(messages.deletedAt),
        isNotNull(channels.serverId),
      ),
    );
  return rows.map((m) => ({
    at: m.at,
    type: 'mention',
    data: {
      actor_id: m.authorId.toString(),
      server_id: m.serverId!.toString(),
      channel_id: m.channelId.toString(),
      message_id: m.id.toString(),
      via: 'user',
    },
    read: now.getTime() - m.at.getTime() > 24 * HOUR_MS,
  }));
}

// REQ-FRIEND-01: a request to An waits for an answer, so it stays unread.
async function friendRequests(db: Db, an: bigint): Promise<Item[]> {
  const rows = await db
    .select({
      by: friendships.requestedBy,
      at: friendships.createdAt,
    })
    .from(friendships)
    .where(
      and(
        eq(friendships.status, FriendshipStatus.pending),
        ne(friendships.requestedBy, an),
        or(eq(friendships.userIdLow, an), eq(friendships.userIdHigh, an)),
      ),
    );
  return rows.map((r) => ({
    at: r.at,
    type: 'friend_request',
    data: { actor_id: r.by.toString() },
    read: false,
  }));
}

// REQ-DMVC-03: a missed call to An in a DM, at the call line's time.
async function missedCalls(db: Db, an: bigint): Promise<Item[]> {
  const rows = await db
    .select({
      id: messages.id,
      authorId: messages.authorId,
      channelId: messages.channelId,
      data: messages.systemData,
      at: messages.createdAt,
    })
    .from(messages)
    .innerJoin(
      channelRecipients,
      and(
        eq(channelRecipients.channelId, messages.channelId),
        eq(channelRecipients.userId, an),
      ),
    )
    .where(
      and(eq(messages.type, messageTypeCode.call), ne(messages.authorId, an)),
    );
  return rows.flatMap((m) => {
    const call = m.data as { status?: string; has_video?: boolean } | null;
    if (call?.status !== 'missed') return [];
    return [
      {
        at: m.at,
        type: 'missed_call' as const,
        data: {
          actor_id: m.authorId.toString(),
          channel_id: m.channelId.toString(),
          call_id: m.id.toString(),
          has_video: !!call.has_video,
        },
        read: true,
      },
    ];
  });
}

// REQ-STUDY-06: someone else gave An the task (CR-28 #50); the reminders An got in the last
// three days, marked sent on the task so the live sweep never sends them again.
async function taskItems(db: Db, an: bigint, now: Date): Promise<Item[]> {
  const rows = await db
    .select({
      id: tasks.id,
      serverId: tasks.serverId,
      channelId: tasks.channelId,
      title: tasks.title,
      status: tasks.status,
      dueAt: tasks.dueAt,
      addedBy: taskAssignees.addedBy,
      addedAt: taskAssignees.addedAt,
    })
    .from(taskAssignees)
    .innerJoin(tasks, eq(tasks.id, taskAssignees.taskId))
    .where(and(eq(taskAssignees.userId, an), isNull(tasks.deletedAt)));
  const items: Item[] = [];
  for (const t of rows) {
    const source = {
      task_id: t.id.toString(),
      server_id: t.serverId.toString(),
      channel_id: t.channelId.toString(),
      title: t.title,
    };
    if (t.addedBy && t.addedBy !== an)
      items.push({
        at: t.addedAt,
        type: 'task_assigned',
        data: {
          ...source,
          actor_id: t.addedBy.toString(),
          due_at: t.dueAt?.toISOString() ?? null,
        },
        taskId: t.id,
        read: true,
      });
    if (!t.dueAt || t.status === TaskStatusCode.done) continue;
    for (const [window, before, column] of WINDOWS) {
      const at = new Date(t.dueAt.getTime() - before);
      if (at > now || now.getTime() - at.getTime() > REMINDERS_BACK_MS)
        continue;
      items.push({
        at,
        type: 'task_reminder',
        data: {
          ...source,
          due_at: t.dueAt.toISOString(),
          window,
          unassigned: false,
        },
        taskId: t.id,
        read: true,
      });
      await db
        .update(tasks)
        .set({ [column]: at })
        .where(and(eq(tasks.id, t.id), isNull(tasks[column])));
    }
  }
  return items;
}

// REQ-SAFE-01 (CR-18 #8): one item per server of An's with open reports, at the first of them.
async function reportsPending(db: Db, an: bigint): Promise<Item[]> {
  const rows = await db
    .select({
      serverId: reportTargets.serverId,
      at: min(reportTargets.firstReportedAt),
    })
    .from(reportTargets)
    .innerJoin(servers, eq(servers.id, reportTargets.serverId))
    .where(
      and(
        eq(servers.ownerId, an),
        eq(reportTargets.status, 'open'),
        isNull(servers.deletedAt),
      ),
    )
    .groupBy(reportTargets.serverId);
  return rows.flatMap((r) =>
    r.serverId && r.at
      ? [
          {
            at: r.at,
            type: 'reports_pending' as const,
            data: { server_id: r.serverId.toString() },
            read: true,
          },
        ]
      : [],
  );
}

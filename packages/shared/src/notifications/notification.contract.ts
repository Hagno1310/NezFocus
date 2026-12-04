import { z } from 'zod';
import {
  ProfileResetData,
  ServerRemovedData,
} from '../admin/reports.contract.js';
import {
  ReportReviewedData,
  ReportsPendingData,
} from '../safety/report.contract.js';
import { MessageAuthor } from '../messages/message.contract.js';
import { SnowflakeId } from '../snowflake.js';
import { type PushType } from './push.contract.js';
import {
  TaskAssignedData,
  TaskReminderData,
  TaskUnassignedData,
} from '../study/task-items.contract.js';

// REQ-NOTIF-05 (v1.10): the one list for notifications.type at MVP. Order matters to no one.
export const NotificationType = z.enum([
  'mention',
  'reply',
  'friend_request',
  'friend_accepted',
  'task_assigned',
  'task_reminder',
  'task_unassigned',
  'missed_call',
  'owner_transferred',
  'moderation',
  'report_reviewed',
  'reports_pending',
  'profile_reset',
  'server_removed',
]);
export type NotificationType = z.infer<typeof NotificationType>;

// NFR-I18N-04: data = ids and values only, never sentences; names and message previews are
// read when the inbox is listed (P4-B1.2 #188), so an edited message shows its new text.
const MessageSource = z.object({
  actor_id: SnowflakeId,
  server_id: SnowflakeId,
  channel_id: SnowflakeId,
  message_id: SnowflakeId,
});

// REQ-MSG-03 / spec 06: "{Tên} nhắc tới @everyone" needs to know how I was mentioned.
const MentionData = z.discriminatedUnion('via', [
  MessageSource.extend({ via: z.enum(['user', 'everyone', 'here']) }),
  MessageSource.extend({ via: z.literal('role'), role_id: SnowflakeId }),
]);

const FromUser = z.object({ actor_id: SnowflakeId });

// REQ-NOTIF-05 `moderation` (no push, never says who): timeout, a changed duration, kick, ban.
// The server's name is read when the inbox is listed: the user may no longer be in it.
export const ModerationData = z.object({
  server_id: SnowflakeId,
  action: z.enum(['timeout', 'timeout_changed', 'kick', 'ban']),
  timeout_until: z.iso.datetime().nullable(),
  reason: z.string().nullable(),
});
export type ModerationData = z.infer<typeof ModerationData>;

// REQ-SRV-05 (08 A4): "An đã chuyển quyền Owner của Ôn thi Giải tích 2 cho bạn".
// auto (REQ-SAFE-02 AC3, CR-29): the Owner was locked for good and the server passed on by
// itself; actor_id is then the former Owner.
export const OwnerTransferredData = z.object({
  actor_id: SnowflakeId,
  server_id: SnowflakeId,
  auto: z.boolean().optional(),
});
export type OwnerTransferredData = z.infer<typeof OwnerTransferredData>;

// REQ-DMVC-03 (CR-28 #49): actor = the caller; "Gọi lại" calls the same type.
export const MissedCallData = z.object({
  actor_id: SnowflakeId,
  channel_id: SnowflakeId,
  call_id: SnowflakeId,
  has_video: z.boolean(),
});
export type MissedCallData = z.infer<typeof MissedCallData>;

export const NotificationData = {
  mention: MentionData,
  reply: MessageSource,
  friend_request: FromUser, // REQ-FRIEND-01: the message is friendships.request_message
  friend_accepted: FromUser, // REQ-FRIEND-02: item of the request's sender
  task_assigned: TaskAssignedData, // REQ-STUDY-06 AC15, CR-28 #50 (P4-A1.1 #162)
  task_reminder: TaskReminderData,
  task_unassigned: TaskUnassignedData,
  missed_call: MissedCallData,
  owner_transferred: OwnerTransferredData,
  moderation: ModerationData,
  report_reviewed: ReportReviewedData, // REQ-SAFE-01 (P3-A5.1 #134)
  reports_pending: ReportsPendingData,
  profile_reset: ProfileResetData, // REQ-ADMIN-03 (P4-A4.2 #176)
  server_removed: ServerRemovedData, // REQ-ADMIN-05
} as const satisfies Record<NotificationType, z.ZodType>;
export type NotificationData<T extends NotificationType = NotificationType> =
  z.infer<(typeof NotificationData)[T]>;

const NotificationBase = z.object({
  id: SnowflakeId,
  task_id: SnowflakeId.nullable(), // SRS 8.2: task_* items, removed with the task
  read: z.boolean(),
  created_at: z.iso.datetime(),
});

const NotificationOf = <T extends NotificationType>(type: T) =>
  NotificationBase.extend({
    type: z.literal(type),
    data: NotificationData[type],
  });

export type Notification = {
  [T in NotificationType]: z.infer<typeof NotificationBase> & {
    type: T;
    data: NotificationData<T>;
  };
}[NotificationType];
// The mapped type above keeps `data` narrowed by `type`; a .map() over the enum cannot.
export const Notification = z.discriminatedUnion(
  'type',
  NotificationType.options.map(NotificationOf) as [
    ReturnType<typeof NotificationOf>,
    ...ReturnType<typeof NotificationOf>[],
  ],
) as unknown as z.ZodType<Notification>;

export const NotificationDeleted = z.object({ ids: z.array(SnowflakeId) });
export type NotificationDeleted = z.infer<typeof NotificationDeleted>;

// REQ-NOTIF-02 / spec 06 › Push: the push an item sends; null = inbox only. missed_call: the
// ringing push was the alert (SRS NOTIF-02 lists no missed-call push, chốt 04/12/2026).
export const NOTIFICATION_PUSH = {
  mention: 'mention',
  reply: 'reply',
  friend_request: 'friend_request',
  friend_accepted: null,
  task_assigned: 'task_assigned',
  task_reminder: 'deadline',
  task_unassigned: null,
  missed_call: null,
  owner_transferred: 'owner_transferred',
  moderation: null,
  report_reviewed: null, // REQ-NOTIF-05 AC12
  reports_pending: null,
  profile_reset: null,
  server_removed: null,
} as const satisfies Record<NotificationType, PushType | null>;

export const NotificationRoutes = {
  // SRS 5.3 Notify · bearer · GET ListNotificationsQuery → NotificationPage
  list: '/users/@me/notifications',
  // POST MarkNotificationsReadRequest → 204; an id that is not mine → 40401, nothing marked
  read: '/users/@me/notifications/read',
} as const;

export const NOTIFICATION_PAGE = 30; // spec 06 S-NOTI-01: 30 items a page

// before = next_cursor of the previous page.
export const ListNotificationsQuery = z.object({
  before: SnowflakeId.optional(),
});
export type ListNotificationsQuery = z.infer<typeof ListNotificationsQuery>;

// What the row shows, read when listed (NFR-I18N-04): names, the message as it reads now.
const InboxSource = z.object({
  // Who the title names: data.actor_id, or report_reviewed's subject. Deleted: names null.
  actor: MessageAuthor.nullable(),
  server: z.object({ id: SnowflakeId, name: z.string() }).nullable(),
  // dm: a DM (missed_call, report_reviewed "Tin nhắn riêng"), name null.
  channel: z
    .object({
      id: SnowflakeId,
      name: z.string().nullable(),
      type: z.enum(['text', 'voice', 'dm']),
    })
    .nullable(),
  role_name: z.string().nullable(), // mention via @role: "{Tên} nhắc tới @{role}"
  // mention / reply: the message now, mentions written "@Tên"; null once it is gone (AC11).
  preview: z
    .object({ text: z.string(), images: z.number().int().nonnegative() })
    .nullable(),
  // friend_request: accepted → "Bạn và {Tên} đã là bạn bè"; declined / cancelled → no item.
  friend: z
    .object({
      state: z.enum(['pending', 'accepted']),
      message: z.string().nullable(), // REQ-FRIEND-01 request message, gone once accepted
    })
    .nullable(),
});

export type InboxItem = Notification & z.infer<typeof InboxSource>;
export const InboxItem = z.discriminatedUnion(
  'type',
  NotificationType.options.map((type) =>
    NotificationOf(type).extend(InboxSource.shape),
  ) as unknown as [
    ReturnType<typeof NotificationOf>,
    ...ReturnType<typeof NotificationOf>[],
  ],
) as unknown as z.ZodType<InboxItem>;

// Newest first. Hidden items (REQ-NOTIF-05 "Gỡ khi nguồn biến mất") are neither listed nor
// counted; a page may hold fewer than 30 then. next_cursor null = end-of-list.
export const NotificationPage = z.object({
  items: z.array(InboxItem),
  next_cursor: SnowflakeId.nullable(),
  unread_count: z.number().int().nonnegative(), // badge of the tab (C-03)
});
export type NotificationPage = z.infer<typeof NotificationPage>;

// AC7: all = mine up to before_id (the newest item the app has); a later item stays unread.
export const MarkNotificationsReadRequest = z.union([
  z.object({ ids: z.array(SnowflakeId).min(1).max(100) }).strict(),
  z.object({ all: z.literal(true), before_id: SnowflakeId }).strict(),
]);
export type MarkNotificationsReadRequest = z.infer<
  typeof MarkNotificationsReadRequest
>;

// SRS 5.4: the same body, to every session of the user (AC2, AC5 sends ids).
export const NotificationRead = MarkNotificationsReadRequest;
export type NotificationRead = MarkNotificationsReadRequest;

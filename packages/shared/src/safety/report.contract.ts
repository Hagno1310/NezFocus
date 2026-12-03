import { z } from 'zod';
import type { AttachmentVariant } from '../attachments/attachment.contract.js';
import { AvatarUrls } from '../auth/auth.contract.js';
import { MessageType } from '../messages/message.contract.js';
import { ModerationReason } from '../servers/member.contract.js';
import {
  TIMEOUT_LEVELS,
  type TimeoutLevel,
} from '../servers/moderation-rules.js';
import { SnowflakeId } from '../snowflake.js';

// Paths relative to /api/v1 (SRS 5.3 Safety, CR-28 #43). The server routes work on a reported
// target (report_targets.id = :targetId) and never name a reporter (REQ-SAFE-01 AC5).
export const ReportRoutes = {
  // POST CreateReportRequest (Idempotency-Key) → 204, also for a re-report of a pending target
  // (AC10) · 40001 (reason, description, own message / self / own server / system message),
  // 40029 (21st of the local day, Retry-After = seconds to local 00:00), 40401 (channel not
  // viewable, message gone, unknown user, server not a member of)
  create: '/reports',
  // GET ReportListQuery → ReportListResponse; no MANAGE_MESSAGES → empty, open_count 0 · 40401
  // (not a member)
  list: '/servers/:id/reports',
  // GET → ReportTargetDetail · 40401 (not a member, or a target the caller cannot see)
  one: '/servers/:id/reports/:targetId',
  // GET → 302 to a short-lived URL, also after the message is deleted · 40401
  file: '/servers/:id/reports/:targetId/attachments/:attachmentId/:variant',
  // POST ReportActionRequest → ReportTargetDetail (handled) · 40001, 40301, 40302, 40401,
  // 40901 (already handled, or being handled right now)
  actions: '/servers/:id/reports/:targetId/actions',
} as const;

export const reportFilePath = (
  serverId: string,
  targetId: string,
  attachmentId: string,
  variant: AttachmentVariant,
) =>
  ReportRoutes.file
    .replace(':id', serverId)
    .replace(':targetId', targetId)
    .replace(':attachmentId', attachmentId)
    .replace(':variant', variant);

export const REPORTS_PER_DAY = 20; // REQ-SAFE-01, per day in user_settings.timezone
export const REPORT_DESCRIPTION_MAX = 500; // REQ-SAFE-01 v1.6
export const REPORT_CONTEXT_MESSAGES = 5; // 5 before and 5 after the message
export const REPORT_PAGE_MAX = 100;

export const ReportTargetType = z.enum(['message', 'user', 'server']);
export type ReportTargetType = z.infer<typeof ReportTargetType>;

// REQ-SAFE-01 (CR-18 #1, #2), form order. Messages (DM too) and servers share one list.
export const MessageReportReason = z.enum([
  'spam',
  'cheating',
  'harassment',
  'sensitive',
  'scam',
  'other',
]);
export const ProfileReportReason = z.enum([
  'offensive_profile',
  'impersonation',
  'spam',
  'other',
]);
export const ReportReason = z.enum([
  ...MessageReportReason.options,
  'offensive_profile',
  'impersonation',
]);
export type ReportReason = z.infer<typeof ReportReason>;

const Description = z
  .string()
  .trim()
  .max(REPORT_DESCRIPTION_MAX)
  .transform((s) => s || null)
  .nullable()
  .optional();

export const CreateReportRequest = z
  .discriminatedUnion('target_type', [
    z.object({
      target_type: z.literal('message'),
      channel_id: SnowflakeId,
      message_id: SnowflakeId,
      reason: MessageReportReason,
      description: Description,
    }),
    // server_id: the server the profile was opened in; none (DM, Bạn bè, inbox) → admin only.
    z.object({
      target_type: z.literal('user'),
      user_id: SnowflakeId,
      server_id: SnowflakeId.nullable().optional(),
      reason: ProfileReportReason,
      description: Description,
    }),
    z.object({
      target_type: z.literal('server'),
      server_id: SnowflakeId,
      reason: MessageReportReason,
      description: Description,
    }),
  ])
  .superRefine((body, ctx) => {
    // REQ-SAFE-01 v1.6: required with "Khác".
    if (body.reason === 'other' && !body.description)
      ctx.addIssue({
        code: 'custom',
        path: ['description'],
        message: 'A description is required with "other"',
        params: { code: 'required' },
      });
  });
export type CreateReportRequest = z.input<typeof CreateReportRequest>;

// status: "Đang chờ" (first report, oldest first) or "Đã xử lý" (last handled first).
// message_id: the targets of one message (S-HOME-04 delete-confirm count, CR-28 #43b).
export const ReportListQuery = z.object({
  status: z.enum(['open', 'handled']).default('open'),
  message_id: SnowflakeId.optional(),
  after: z.string().max(100).optional(),
  limit: z.coerce.number().int().min(1).max(REPORT_PAGE_MAX).default(50),
});
export type ReportListQuery = z.infer<typeof ReportListQuery>;

const TimeoutLevelKey = z.enum(
  TIMEOUT_LEVELS.map((l) => l.key) as [TimeoutLevel, ...TimeoutLevel[]],
);

// One request per decision. delete_message = "Xóa cả tin bị báo cáo" (message targets): with a
// message already deleted by its author it is skipped (CR-28 #45b).
export const ReportActionRequest = z.discriminatedUnion('action', [
  z.object({ action: z.literal('dismiss') }),
  z.object({ action: z.literal('delete_message') }),
  z.object({
    action: z.literal('timeout'),
    level: TimeoutLevelKey,
    reason: ModerationReason,
    delete_message: z.boolean().default(false),
  }),
  z.object({
    action: z.literal('kick'),
    reason: ModerationReason,
    delete_message: z.boolean().default(false),
  }),
  z.object({
    action: z.literal('ban'),
    reason: ModerationReason,
    delete_message_days: z
      .union([z.literal(0), z.literal(1), z.literal(7)])
      .default(0),
    delete_message: z.boolean().default(false),
  }),
]);
export type ReportActionRequest = z.input<typeof ReportActionRequest>;
export type ReportAction = z.infer<typeof ReportActionRequest>['action'];

// The people in a report, as shown now (deleted account: id only, "Tài khoản đã bị xóa").
export const ReportPerson = z.object({
  id: SnowflakeId,
  username: z.string().nullable(),
  display_name: z.string().nullable(),
  avatar: AvatarUrls.nullable(),
});
export type ReportPerson = z.infer<typeof ReportPerson>;

// One message of the snapshot; `reported` marks the reported one (bordered in primary).
// Image URLs go through ReportRoutes.file, so they stay readable after a delete.
export const EvidenceMessage = z.object({
  id: SnowflakeId,
  author: ReportPerson,
  type: MessageType,
  content: z.string(),
  attachments: z.array(
    z.object({
      id: SnowflakeId,
      content_type: z.string(),
      width: z.number().int().nullable(),
      height: z.number().int().nullable(),
      url: z.string(),
      thumbnail_url: z.string(),
    }),
  ),
  created_at: z.iso.datetime(),
  edited_at: z.iso.datetime().nullable(),
  reported: z.boolean(),
});
export type EvidenceMessage = z.infer<typeof EvidenceMessage>;

// REQ-SAFE-01: the snapshot taken with the first report ("Ảnh chụp lúc báo cáo · 20:07").
export const ReportEvidence = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('message'),
    taken_at: z.iso.datetime(),
    channel: z.object({ id: SnowflakeId, name: z.string().nullable() }), // name null in a DM
    messages: z.array(EvidenceMessage), // ≤ 5 before, the message, ≤ 5 after, oldest first
  }),
  z.object({
    kind: z.literal('user'),
    taken_at: z.iso.datetime(),
    user: ReportPerson.extend({ bio: z.string().nullable() }),
  }),
  z.object({
    kind: z.literal('server'),
    taken_at: z.iso.datetime(),
    server: z.object({
      id: SnowflakeId,
      name: z.string(),
      icon_url: z.string().nullable(),
      member_count: z.number().int(),
    }),
  }),
]);
export type ReportEvidence = z.infer<typeof ReportEvidence>;

// REQ-SAFE-02: "Thời hạn khóa"; a new lock replaces the old one, from the moment of confirming.
export const SuspensionDuration = z.enum(['1d', '7d', '30d', 'permanent']);
export type SuspensionDuration = z.infer<typeof SuspensionDuration>;

// SRS 8.2 report_targets.actions: every action of the one decision, in the order of the
// sentence ("đã xóa tin và tạm khóa 1 giờ"). The last four are an admin's (REQ-ADMIN-03, -05):
// server_removed closes the other cases of a server an admin removed ("Server đã bị gỡ").
export const ReportOutcome = z.discriminatedUnion('type', [
  z.object({ type: z.literal('dismiss') }),
  z.object({ type: z.literal('delete_message') }),
  z.object({
    type: z.literal('timeout'),
    level: TimeoutLevelKey,
    timeout_until: z.iso.datetime(),
  }),
  z.object({ type: z.literal('kick') }),
  z.object({
    type: z.literal('ban'),
    delete_message_days: z.union([z.literal(0), z.literal(1), z.literal(7)]),
  }),
  z.object({
    type: z.literal('suspend'),
    duration: SuspensionDuration,
    until: z.iso.datetime().nullable(), // null = permanent
  }),
  z.object({ type: z.literal('reset_profile') }),
  z.object({ type: z.literal('remove_server') }),
  z.object({ type: z.literal('server_removed') }),
]);
export type ReportOutcome = z.infer<typeof ReportOutcome>;

export const ReportHandledVia = z.enum(['reports', 'channel', 'admin']);
export type ReportHandledVia = z.infer<typeof ReportHandledVia>;

// SRS 8.2 report_targets.status; the API shows actioned and dismissed as one "handled".
export const ReportTargetStatus = z.enum(['open', 'actioned', 'dismissed']);
export type ReportTargetStatus = z.infer<typeof ReportTargetStatus>;

// "Bình đã xóa tin và tạm khóa 1 giờ · 20:10"; admin → "Đội ngũ NezFocus" (v1.10), no name.
export const ReportResult = z.object({
  handled_by: z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('member'), user: ReportPerson }),
    z.object({ kind: z.literal('admin') }),
  ]),
  handled_via: ReportHandledVia, // channel = "{Người} đã xóa tin trong kênh"
  handled_at: z.iso.datetime(),
  actions: z.array(ReportOutcome),
});
export type ReportResult = z.infer<typeof ReportResult>;

// One row of the Báo cáo tab.
export const ReportTargetSummary = z.object({
  id: SnowflakeId,
  target_type: ReportTargetType,
  status: z.enum(['open', 'handled']),
  subject: ReportPerson.nullable(), // whose message / profile; null for a server
  channel: z
    .object({ id: SnowflakeId, name: z.string().nullable() })
    .nullable(),
  message_id: SnowflakeId.nullable(),
  excerpt: z.string().nullable(), // the message text or the bio, as reported
  report_count: z.number().int(),
  reasons: z.array(ReportReason), // distinct, in order of first appearance
  first_reported_at: z.iso.datetime(),
  result: ReportResult.nullable(),
});
export type ReportTargetSummary = z.infer<typeof ReportTargetSummary>;

export const ReportListResponse = z.object({
  targets: z.array(ReportTargetSummary),
  open_count: z.number().int(), // pending targets the caller sees: the badge (CR-28 #43a)
  next_cursor: z.string().nullable(),
});
export type ReportListResponse = z.infer<typeof ReportListResponse>;

export const ReportTargetDetail = ReportTargetSummary.extend({
  evidence: ReportEvidence,
  // oldest first: "{Lý do} · {giờ}" and the description (null → "Không có mô tả")
  reports: z.array(
    z.object({
      reason: ReportReason,
      description: z.string().nullable(),
      created_at: z.iso.datetime(),
    }),
  ),
  // message targets: false = "Tin nhắn gốc đã bị xóa." (message-gone)
  message_exists: z.boolean().nullable(),
  // user targets: "Hồ sơ đã thay đổi sau khi báo cáo."
  profile_changed: z.boolean().nullable(),
  // in_server false = "{tên} không còn ở server."; timeout_until = "đang bị tạm khóa tới …"
  subject_member: z
    .object({
      in_server: z.boolean(),
      timeout_until: z.iso.datetime().nullable(),
    })
    .nullable(),
  // the subject's role is level with or above the caller's: "Bạn không xử lý được …"
  outranked: z.boolean(),
  // what the caller may do now (empty once handled): the buttons and act-sheet rows
  available_actions: z.array(
    z.enum(['dismiss', 'delete_message', 'timeout', 'kick', 'ban']),
  ),
});
export type ReportTargetDetail = z.infer<typeof ReportTargetDetail>;

// REQ-NOTIF-05 data (CR-28 #43f): ids only, no actor_id (the item never says who acted).
export const ReportReviewedData = z.object({
  target_type: ReportTargetType,
  subject_id: SnowflakeId.nullable(), // "của Khánh"; null for a server
  server_id: SnowflakeId.nullable(), // the reported server, or the server of a message / profile
  channel_id: SnowflakeId.nullable(), // message: its channel (a DM → "Tin nhắn riêng")
});
export type ReportReviewedData = z.infer<typeof ReportReviewedData>;

export const ReportsPendingData = z.object({ server_id: SnowflakeId });
export type ReportsPendingData = z.infer<typeof ReportsPendingData>;

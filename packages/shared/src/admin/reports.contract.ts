import { z } from 'zod';
import { AvatarUrls } from '../auth/auth.contract.js';
import {
  ReportEvidence,
  ReportHandledVia,
  ReportOutcome,
  ReportReason,
  ReportTargetType,
  SuspensionDuration,
} from '../safety/report.contract.js';
import { SnowflakeId } from '../snowflake.js';
import { adminPage, AdminPageQuery } from './pagination.contract.js';

// Paths relative to /api/v1 (SRS 5.3 Admin, CR-29). A case is named by its case_no ("#57"), the
// number on the admin web's URL (/reports/57). Cookie only, like every /admin/* route.
export const AdminReportRoutes = {
  // GET AdminReportListQuery → AdminReportListResponse · 40001
  list: '/admin/reports',
  // GET the same filters → AdminReportCaseNos: the whole filtered queue for "Việc 3 / 12" (C-46)
  caseNos: '/admin/reports/case-nos',
  // GET → AdminReportCounts: the sidebar badge and the Tổng quan card (REQ-ADMIN-03 AC8)
  counts: '/admin/reports/counts',
  // GET → AdminReportDetail · 40401
  one: '/admin/reports/:caseNo',
  // GET → 302 to a short-lived URL, also after the message is deleted · 40401
  file: '/admin/reports/:caseNo/attachments/:attachmentId/:variant',
  // POST AdminReportActionRequest → AdminReportDetail (handled, with its receipt) · 40001,
  // 40401, 40901 (handled meanwhile, or a moderator is acting: read the case again for the
  // receipt), 40909 (new reports or the message gone since `seen`: nothing done), 40910 (remove
  // server: the name typed is no longer the server's name)
  actions: '/admin/reports/:caseNo/actions',
} as const;

// CR-29: the admins for the "Người xử lý" / "Người làm" filters, disabled ones too.
export const AdminAccountRoutes = {
  // GET → AdminAccountList
  list: '/admin/accounts',
} as const;

export const adminReportFilePath = (
  caseNo: number,
  attachmentId: string,
  variant: 'original' | 'thumbnail',
) =>
  AdminReportRoutes.file
    .replace(':caseNo', String(caseNo))
    .replace(':attachmentId', attachmentId)
    .replace(':variant', variant);

// REQ-ADMIN-03 "Ưu tiên": Cần admin = admin only, or with moderators and first reported over
// 24 hours ago. The handled tab has no "Cần admin".
export const AdminReportScope = z.enum([
  'needs_admin',
  'admin_only',
  'moderated',
  'all',
]);
export type AdminReportScope = z.infer<typeof AdminReportScope>;

export const AdminReportStatus = z.enum(['open', 'handled']);
export type AdminReportStatus = z.infer<typeof AdminReportStatus>;

// "Chỉ admin" and why (spec W1 › "Ai xử lý được"; CR-29 adds no_moderator).
export const AdminOnlyReason = z.enum([
  'dm',
  'subject_moderator',
  'no_moderator',
  'server',
  'outside_server',
]);
export type AdminOnlyReason = z.infer<typeof AdminOnlyReason>;

// "57" or "#57" is a case number; anything else is a username (CR-29).
export const caseNoOf = (q: string | undefined): number | null => {
  const m = q?.trim().match(/^#?(\d{1,9})$/);
  return m ? Number(m[1]) : null;
};

// "a,b,a" → ["a", "b"]: a query list, each item checked.
export const csvList = <T extends z.ZodType<string, string>>(item: T) =>
  z
    .string()
    .transform((s) => [...new Set(s.split(',').filter(Boolean))])
    .pipe(z.array(item));

// handled_by: one admin ("admin:123") or every moderator ("moderator"); absent = everyone.
export const AdminReportHandlerFilter = z.union([
  z.literal('moderator'),
  z.string().regex(/^admin:\d{1,20}$/),
]);

const filterShape = {
  status: AdminReportStatus.default('open'),
  scope: AdminReportScope.optional(),
  type: csvList(ReportTargetType).optional(),
  reason: csvList(ReportReason).optional(),
  handled_by: AdminReportHandlerFilter.optional(),
  subject: SnowflakeId.optional(), // a user's cases, from S-ADM-USR-02 (CR-29)
  q: z.string().trim().max(64).optional(),
};

type FilterIn = {
  status: AdminReportStatus;
  scope?: AdminReportScope | undefined;
  handled_by?: string | undefined;
};

const checkFilter = (f: FilterIn, ctx: z.RefinementCtx) => {
  if (f.status === 'handled' && f.scope === 'needs_admin')
    ctx.addIssue({
      code: 'custom',
      path: ['scope'],
      message: 'The handled tab has no "needs_admin"',
      params: { code: 'invalid' },
    });
  if (f.status === 'open' && f.handled_by)
    ctx.addIssue({
      code: 'custom',
      path: ['handled_by'],
      message: 'Only the handled tab filters by handler',
      params: { code: 'invalid' },
    });
};

const withScope = <T extends FilterIn>(f: T) => ({
  ...f,
  scope: f.scope ?? (f.status === 'open' ? 'needs_admin' : 'all'),
});

export const AdminReportFilter = z
  .object(filterShape)
  .superRefine(checkFilter)
  .transform(withScope);
export type AdminReportFilter = z.output<typeof AdminReportFilter>;

export const AdminReportListQuery = AdminPageQuery.extend(filterShape)
  .superRefine(checkFilter)
  .transform(withScope);
export type AdminReportListQuery = z.output<typeof AdminReportListQuery>;

// A user as the admin sees them: the real username even while pending deletion; null once purged.
export const AdminReportPerson = z.object({
  id: SnowflakeId,
  username: z.string().nullable(),
});
export type AdminReportPerson = z.infer<typeof AdminReportPerson>;

// "Nơi": the channel (server name above, #kênh below), a DM, the reported server, or none.
export const AdminReportPlace = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('channel'),
    server_id: SnowflakeId,
    server_name: z.string(),
    channel_name: z.string().nullable(),
  }),
  z.object({
    kind: z.literal('dm'),
    between: z.array(z.string().nullable()), // usernames, the subject first
  }),
  z.object({
    kind: z.literal('server'),
    server_id: SnowflakeId,
    server_name: z.string(), // as reported: the case title keeps the snapshot (ADMIN-03)
  }),
  z.object({ kind: z.literal('outside') }), // a profile opened outside any server
]);
export type AdminReportPlace = z.infer<typeof AdminReportPlace>;

// The real handler (REQ-ADMIN-03 "Hàng"): an admin by name, a moderator by username.
export const AdminReportHandler = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('admin'), id: SnowflakeId, name: z.string() }),
  z.object({
    kind: z.literal('moderator'),
    id: SnowflakeId,
    username: z.string().nullable(),
  }),
]);
export type AdminReportHandler = z.infer<typeof AdminReportHandler>;

export const AdminReportRow = z.object({
  case_no: z.number().int(),
  target_type: ReportTargetType,
  status: AdminReportStatus,
  subject: AdminReportPerson.nullable(), // whose message / profile; null for a server
  place: AdminReportPlace,
  scope: z.enum(['admin_only', 'moderated']),
  admin_only_reason: AdminOnlyReason.nullable(),
  overdue: z.boolean(), // "Quá 24 giờ": moderated, open, first reported over 24 hours ago
  report_count: z.number().int(),
  reasons: z.array(ReportReason), // distinct, in order of first appearance
  first_reported_at: z.iso.datetime(),
  handled: z
    .object({
      by: AdminReportHandler,
      via: ReportHandledVia,
      at: z.iso.datetime(),
      actions: z.array(ReportOutcome),
    })
    .nullable(),
});
export type AdminReportRow = z.infer<typeof AdminReportRow>;

// not_due_count: "Còn {n} việc có người quản lý server, chưa quá 24 giờ." — open moderated cases
// under 24 hours that the other filters keep; null outside scope needs_admin.
export const AdminReportListResponse = adminPage(AdminReportRow).extend({
  not_due_count: z.number().int().nullable(),
});
export type AdminReportListResponse = z.infer<typeof AdminReportListResponse>;

export const AdminReportCaseNos = z.object({
  case_nos: z.array(z.number().int()),
});
export type AdminReportCaseNos = z.infer<typeof AdminReportCaseNos>;

export const AdminReportCounts = z.object({
  needs_admin: z.number().int(), // the badge and "Cần admin xử lý"
  open: z.number().int(), // "{n} đang chờ tất cả"
});
export type AdminReportCounts = z.infer<typeof AdminReportCounts>;

// The admin actions of REQ-ADMIN-03 / ADMIN-04 / ADMIN-05 (platform_audit_logs.action_type).
export const AdminAuditAction = z.enum([
  'REPORT_DISMISS',
  'MESSAGE_DELETE',
  'USER_SUSPEND',
  'USER_UNSUSPEND',
  'PROFILE_RESET',
  'SERVER_REMOVE',
  'SERVER_OWNER_TRANSFER',
  'ADMIN_CREATE',
  'ADMIN_PASSWORD_SET',
  'ADMIN_RENAME',
  'ADMIN_DISABLE',
  'ADMIN_ENABLE',
]);
export type AdminAuditAction = z.infer<typeof AdminAuditAction>;

// One admin action against the subject ("Bị admin xử lý {n} lần", C-56). admin null = the CLI or
// the system; case_no null = from the user / server page.
export const AdminHistoryItem = z.object({
  id: SnowflakeId,
  action: AdminAuditAction,
  at: z.iso.datetime(),
  admin: z.object({ id: SnowflakeId, name: z.string() }).nullable(),
  case_no: z.number().int().nullable(),
  duration: SuspensionDuration.nullable(),
  message_deleted: z.boolean(),
  reason: ReportReason.nullable(),
  message: z.string().nullable(),
  note: z.string().nullable(),
  server_name: z.string().nullable(), // SERVER_REMOVE: "Gỡ server Chợ tài liệu K22" (W2)
});
export type AdminHistoryItem = z.infer<typeof AdminHistoryItem>;

// The account as it stands now (SubjectCard, panel rules).
export const AdminSubjectAccount = z.object({
  id: SnowflakeId,
  username: z.string().nullable(),
  status: z.enum(['active', 'pending_deletion', 'deleted']),
  // null = not suspended; until null = permanent (CR-29)
  suspension: z
    .object({
      until: z.iso.datetime().nullable(),
      reason: ReportReason.nullable(),
    })
    .nullable(),
  // the servers they own, oldest first: "khanh.le là Owner của …" in the permanent dialog
  owned_servers: z.array(z.object({ id: SnowflakeId, name: z.string() })),
  // the actions counted in "Bị admin xử lý {n} lần", newest first (CR-29: no unsuspend)
  history: z.array(AdminHistoryItem),
});
export type AdminSubjectAccount = z.infer<typeof AdminSubjectAccount>;

// What is true of the reported thing now, next to the snapshot ("Lúc báo cáo / Hiện tại").
export const AdminReportCurrent = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('message'),
    exists: z.boolean(),
    // set when the message was edited after the snapshot; content is the current text
    edited_at: z.iso.datetime().nullable(),
    content: z.string().nullable(),
  }),
  z.object({
    kind: z.literal('user'),
    changed: z.boolean(),
    user: z.object({
      username: z.string().nullable(),
      display_name: z.string().nullable(),
      avatar: AvatarUrls.nullable(),
      bio: z.string().nullable(),
    }),
  }),
  z.object({
    kind: z.literal('server'),
    changed: z.boolean(),
    server: z.object({
      name: z.string(),
      icon_url: z.string().nullable(),
      member_count: z.number().int(),
    }),
    owner: AdminReportPerson.nullable(),
    deleted_at: z.iso.datetime().nullable(), // the Owner deleted it (pending deletion)
    removed_at: z.iso.datetime().nullable(), // an admin removed it (CR-29)
  }),
]);
export type AdminReportCurrent = z.infer<typeof AdminReportCurrent>;

export const AdminReportAction = z.enum([
  'dismiss',
  'delete_message',
  'suspend',
  'reset_profile',
  'remove_server',
]);
export type AdminReportAction = z.infer<typeof AdminReportAction>;

// Why an action is greyed out: "Tin đã bị xóa", "Tài khoản đang chờ xóa", "Tài khoản đã bị xóa".
export const AdminActionBlock = z.enum([
  'message_deleted',
  'pending_deletion',
  'deleted',
]);
export type AdminActionBlock = z.infer<typeof AdminActionBlock>;

// The receipt of a handled case (C-50): who, what, when; reason / message / note only from an admin.
export const AdminReceipt = z.object({
  by: AdminReportHandler,
  via: ReportHandledVia,
  at: z.iso.datetime(),
  actions: z.array(ReportOutcome),
  reason: ReportReason.nullable(),
  message: z.string().nullable(),
  note: z.string().nullable(),
  audit_log_id: SnowflakeId.nullable(), // "Xem trong Nhật ký"
});
export type AdminReceipt = z.infer<typeof AdminReceipt>;

export const AdminReportDetail = AdminReportRow.extend({
  evidence: ReportEvidence, // image URLs go through AdminReportRoutes.file
  // oldest first; the admin sees every reporter (REQ-SAFE-01 AC5 hides them from everyone else)
  reports: z.array(
    z.object({
      reason: ReportReason,
      description: z.string().nullable(),
      created_at: z.iso.datetime(),
      reporter: AdminReportPerson.nullable(),
    }),
  ),
  current: AdminReportCurrent,
  subject_account: AdminSubjectAccount.nullable(), // the message author / profile owner
  // the subject in the case's server: "Vẫn ở …", "Đã rời …", "Đã bị cấm khỏi …"
  subject_membership: z.enum(['member', 'left', 'banned']).nullable(),
  receipt: AdminReceipt.nullable(),
  available_actions: z.array(
    z.object({
      action: AdminReportAction,
      blocked: AdminActionBlock.nullable(),
    }),
  ),
});
export type AdminReportDetail = z.infer<typeof AdminReportDetail>;

export const AdminAccountSummary = z.object({
  id: SnowflakeId,
  name: z.string(),
  disabled: z.boolean(),
});
export const AdminAccountList = z.object({
  admins: z.array(AdminAccountSummary), // by name
});
export type AdminAccountList = z.infer<typeof AdminAccountList>;

// REQ-ADMIN-03: lời nhắn ≤ 200, ghi chú ≤ 500, counted in characters (an emoji is one), like the
// admin web counts them; `.max()` would count UTF-16 units.
export const ADMIN_MESSAGE_MAX = 200;
export const ADMIN_NOTE_MAX = 500;
export const adminText = (max: number) =>
  z
    .string()
    .trim()
    .refine((s) => [...s].length <= max, {
      message: `At most ${max} characters`,
      params: { code: 'too_long' },
    })
    .transform((s) => s || null)
    .nullable()
    .optional();

// What the admin saw when confirming (CR-29): a new report or the message gone since → 40909.
export const AdminActionSeen = z.object({
  report_count: z.number().int().min(0),
  message_exists: z.boolean().nullable(),
});

const base = { seen: AdminActionSeen, note: adminText(ADMIN_NOTE_MAX) };
const toSubject = {
  ...base,
  reason: ReportReason,
  message: adminText(ADMIN_MESSAGE_MAX),
};

// One request per decision (REQ-ADMIN-03 "Hành động"); suspend with delete_message is still one
// decision and one platform_audit_logs row.
export const AdminReportActionRequest = z.discriminatedUnion('action', [
  z.object({ action: z.literal('dismiss'), ...base }),
  z.object({ action: z.literal('delete_message'), ...base }),
  z.object({
    action: z.literal('suspend'),
    ...toSubject,
    duration: SuspensionDuration,
    delete_message: z.boolean().default(false),
  }),
  z.object({ action: z.literal('reset_profile'), ...toSubject }),
  z.object({
    action: z.literal('remove_server'),
    ...toSubject,
    confirm_name: z.string().max(200), // REQ-ADMIN-05: typed into the dialog
  }),
]);
export type AdminReportActionRequest = z.input<typeof AdminReportActionRequest>;
export type AdminReportActionBody = z.output<typeof AdminReportActionRequest>;

// REQ-NOTIF-05 data of the two admin items (P4-B1.1 #187 adopts them, CR-29).
export const ProfileResetData = z.object({
  reason: ReportReason,
  message: z.string().nullable(),
});
export type ProfileResetData = z.infer<typeof ProfileResetData>;

export const ServerRemovedData = z.object({
  server_id: SnowflakeId,
  server_name: z.string(),
  reason: ReportReason,
  message: z.string().nullable(),
});
export type ServerRemovedData = z.infer<typeof ServerRemovedData>;

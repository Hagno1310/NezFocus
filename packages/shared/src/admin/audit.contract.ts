import { z } from 'zod';
import { ReportReason, SuspensionDuration } from '../safety/report.contract.js';
import { SnowflakeId } from '../snowflake.js';
import { adminPage, AdminPageQuery } from './pagination.contract.js';
import { AdminAuditAction, csvList } from './reports.contract.js';

// SRS 5.3 Admin, REQ-ADMIN-06 (W3 S-ADM-LOG-01). Read only: no route changes or deletes a row.
export const AdminAuditLogRoutes = {
  // GET AdminAuditLogQuery → AdminAuditLogPage · 40001
  list: '/admin/audit-logs',
} as const;

// One admin ("admin:123"), the CLI menu ("Người vận hành (CLI)") or the system ("Tự động").
export const AdminAuditActorFilter = z.union([
  z.literal('cli'),
  z.literal('system'),
  z.string().regex(/^admin:\d{1,20}$/),
]);
export type AdminAuditActorFilter = z.infer<typeof AdminAuditActorFilter>;

// CR-29 B7: 7 / 30 days in Vietnam time, today counted in.
export const AdminAuditRange = z.enum(['today', '7d', '30d']);
export type AdminAuditRange = z.infer<typeof AdminAuditRange>;

const Day = z.iso.date(); // a day in Vietnam time

export const AdminAuditLogQuery = AdminPageQuery.extend({
  actor: AdminAuditActorFilter.optional(),
  // "Xóa tin" also finds a lock that deleted the message (REQ-ADMIN-06, AC4).
  action: csvList(AdminAuditAction).optional(),
  range: AdminAuditRange.optional(),
  from: Day.optional(),
  to: Day.optional(),
  entry: SnowflakeId.optional(), // the page holding this row, when the filter keeps it
}).superRefine((q, ctx) => {
  // CR-29 B7: a range or two days, never both, never one day alone.
  if (q.range && (q.from || q.to))
    ctx.addIssue({
      code: 'custom',
      path: ['range'],
      message: 'range or from / to, not both',
    });
  if (!q.from !== !q.to)
    ctx.addIssue({
      code: 'custom',
      path: [q.from ? 'to' : 'from'],
      message: 'from and to go together',
    });
  if (q.from && q.to && q.from > q.to)
    ctx.addIssue({ code: 'custom', path: ['to'], message: 'to before from' });
});
export type AdminAuditLogQuery = z.infer<typeof AdminAuditLogQuery>;

export const AdminAuditActor = z.discriminatedUnion('kind', [
  // the admin's name now, not when they acted (REQ-ADMIN-06)
  z.object({ kind: z.literal('admin'), id: SnowflakeId, name: z.string() }),
  z.object({ kind: z.literal('cli') }),
  z.object({ kind: z.literal('system') }),
]);
export type AdminAuditActor = z.infer<typeof AdminAuditActor>;

// "Đối tượng". username / author null = the account was purged ("Tài khoản đã bị xóa").
export const AdminAuditTarget = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('user'),
    id: SnowflakeId,
    username: z.string().nullable(),
    profile: z.boolean(), // a profile report dismissed: "Hồ sơ của {username}"
  }),
  z.object({
    type: z.literal('message'),
    id: SnowflakeId,
    author_id: SnowflakeId.nullable(),
    author: z.string().nullable(),
  }),
  z.object({
    type: z.literal('server'),
    id: SnowflakeId,
    name: z.string(), // the name when it was done
    link: z.boolean(), // false once purged after the Owner's delete (a removed one stays open)
  }),
  z.object({ type: z.literal('admin'), id: SnowflakeId, email: z.string() }),
]);
export type AdminAuditTarget = z.infer<typeof AdminAuditTarget>;

// What the "Chi tiết" line is made of; null where the action has no such thing.
export const AdminAuditDetails = z.object({
  until: z.iso.datetime().nullable(), // USER_SUSPEND, null = permanent
  previous_until: z.iso.datetime().nullable(), // USER_UNSUSPEND: the end it came before
  reports_closed: z.number().int().nullable(),
  members_lost: z.number().int().nullable(),
  from_owner: z.string().nullable(), // SERVER_OWNER_TRANSFER, also the account locked
  to_owner: z.string().nullable(),
  old_name: z.string().nullable(), // ADMIN_RENAME
  new_name: z.string().nullable(),
  email: z.string().nullable(), // ADMIN_CREATE: never the password
  display_name: z.string().nullable(),
});
export type AdminAuditDetails = z.infer<typeof AdminAuditDetails>;

export const AdminAuditItem = z.object({
  id: SnowflakeId,
  at: z.iso.datetime(),
  actor: AdminAuditActor,
  action: AdminAuditAction,
  duration: SuspensionDuration.nullable(),
  message_deleted: z.boolean(), // "Khóa tài khoản 7 ngày, xóa tin"
  target: AdminAuditTarget,
  case_no: z.number().int().nullable(),
  reason: ReportReason.nullable(),
  message: z.string().nullable(), // the words sent to the person acted on
  note: z.string().nullable(),
  details: AdminAuditDetails,
});
export type AdminAuditItem = z.infer<typeof AdminAuditItem>;

// entry: the row asked for when this page holds it (opened and marked), else null.
export const AdminAuditLogPage = adminPage(AdminAuditItem).extend({
  entry: SnowflakeId.nullable(),
});
export type AdminAuditLogPage = z.infer<typeof AdminAuditLogPage>;

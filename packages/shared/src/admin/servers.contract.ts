import { z } from 'zod';
import { ReportReason } from '../safety/report.contract.js';
import { SnowflakeId } from '../snowflake.js';
import {
  adminPage,
  AdminPageQuery,
  adminSortQuery,
} from './pagination.contract.js';
import {
  ADMIN_MESSAGE_MAX,
  ADMIN_NOTE_MAX,
  AdminHistoryItem,
  AdminReportRow,
  adminText,
} from './reports.contract.js';
import { AdminUserSuspension } from './users.contract.js';

// SRS 5.3 Admin, REQ-ADMIN-05 (W2 S-ADM-SRV-01, 02). Cookie only, like every /admin/* route.
export const AdminServerRoutes = {
  // GET AdminServerListQuery → AdminServerListResponse · 40001 (unknown sort)
  list: '/admin/servers',
  // GET → AdminServerDetail · 40401 (no such server, or purged without an admin removal)
  one: '/admin/servers/:id',
  // POST AdminServerRemoveRequest → AdminServerActionResult · 40401, 40901 (removed already),
  // 40910 (renamed: the current name in errors.confirm_name[0].message)
  remove: '/admin/servers/:id/remove',
} as const;

export const ADMIN_SERVER_SORTS = [
  'created_at',
  'member_count',
  'open_reports',
] as const;

export const AdminServerListQuery = AdminPageQuery.extend(
  adminSortQuery(ADMIN_SERVER_SORTS, 'created_at').shape,
).extend({
  q: z.string().trim().max(100).optional(), // the name, without case or accents (CR-29 A13)
});
export type AdminServerListQuery = z.input<typeof AdminServerListQuery>;
export type AdminServerListParams = z.output<typeof AdminServerListQuery>;

const AdminServerOwner = z.object({
  id: SnowflakeId,
  username: z.string().nullable(), // null: the account is gone
});

export const AdminServerRow = z.object({
  id: SnowflakeId,
  name: z.string(),
  icon_url: z.string().nullable(),
  owner: AdminServerOwner,
  created_at: z.iso.datetime(),
  member_count: z.number().int().min(0),
  open_reports: z.number().int().min(0), // about the server and its messages, as in the queue
});
export type AdminServerRow = z.infer<typeof AdminServerRow>;

export const AdminServerListResponse = adminPage(AdminServerRow);
export type AdminServerListResponse = z.infer<typeof AdminServerListResponse>;

// "Trạng thái" of the strip: removed by an admin, or deleted by the Owner and still restorable.
export const AdminServerState = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('active') }),
  z.object({
    kind: z.literal('removed'),
    at: z.iso.datetime(),
    reason: ReportReason.nullable(),
  }),
  z.object({
    kind: z.literal('owner_deleted'),
    restore_until: z.iso.datetime(),
  }),
]);
export type AdminServerState = z.infer<typeof AdminServerState>;

// No description, members or channel content (REQ-ADMIN-05).
export const AdminServerDetail = z.object({
  id: SnowflakeId,
  name: z.string(),
  icon_url: z.string().nullable(),
  study: z.boolean(), // "Study Server" / "Server"
  created_at: z.iso.datetime(),
  owner: AdminServerOwner.extend({
    suspension: AdminUserSuspension.nullable(),
  }),
  member_count: z.number().int().min(0), // removed and purged: the count when removed (A14)
  channel_count: z.number().int().min(0), // text and voice, no categories
  state: AdminServerState,
  // About the server and its messages, not profiles reported there (W2 Q6). The first 100;
  // the totals head the blocks.
  open_reports: z.array(AdminReportRow), // oldest first
  open_total: z.number().int().min(0),
  handled_reports: z.array(AdminReportRow), // newest first
  handled_total: z.number().int().min(0),
  history: z.array(AdminHistoryItem), // its removal, once removed
});
export type AdminServerDetail = z.infer<typeof AdminServerDetail>;

// Reason, message and note from the panel; the dialog only asks for the name (CR-29 A16).
export const AdminServerRemoveRequest = z.object({
  reason: ReportReason,
  message: adminText(ADMIN_MESSAGE_MAX),
  note: adminText(ADMIN_NOTE_MAX),
  confirm_name: z.string().max(200),
});
export type AdminServerRemoveRequest = z.input<typeof AdminServerRemoveRequest>;
export type AdminServerRemoveBody = z.output<typeof AdminServerRemoveRequest>;

// The page as it is after the removal; the receipt is the history item `log_id` names.
export const AdminServerActionResult = z.object({
  server: AdminServerDetail,
  log_id: SnowflakeId,
});
export type AdminServerActionResult = z.infer<typeof AdminServerActionResult>;

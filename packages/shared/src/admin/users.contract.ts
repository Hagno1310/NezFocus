import { z } from 'zod';
import { AvatarUrls } from '../auth/auth.contract.js';
import { ReportReason, SuspensionDuration } from '../safety/report.contract.js';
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

// SRS 5.3 Admin, REQ-ADMIN-04 (W2 S-ADM-USR-01, 02). Cookie only, like every /admin/* route.
export const AdminUserRoutes = {
  // GET AdminUserListQuery → AdminUserListResponse · 40001 (unknown sort / status)
  list: '/admin/users',
  // GET → AdminUserDetail · 40401 (no such user, or one who never completed their account)
  one: '/admin/users/:id',
  // POST AdminUserSuspendRequest → AdminUserActionResult · 40401, 40910 (changed since `seen`)
  suspend: '/admin/users/:id/suspend',
  // POST AdminUserUnsuspendRequest → AdminUserActionResult · 40401, 40910 (not locked any more)
  unsuspend: '/admin/users/:id/unsuspend',
  // POST AdminUserResetProfileRequest → AdminUserActionResult · 40001 (pending deletion), 40401,
  // 40910
  resetProfile: '/admin/users/:id/reset-profile',
} as const;

export const ADMIN_USER_SORTS = [
  'created_at',
  'last_active',
  'open_reports',
] as const;

// "Tất cả · Hoạt động · Bị khóa · Chờ xóa"; someone both locked and pending deletion is in both
// (CR-29 A2).
export const AdminUserStatusFilter = z.enum([
  'all',
  'active',
  'suspended',
  'pending_deletion',
]);
export type AdminUserStatusFilter = z.infer<typeof AdminUserStatusFilter>;

export const AdminUserListQuery = AdminPageQuery.extend(
  adminSortQuery(ADMIN_USER_SORTS, 'created_at').shape,
).extend({
  q: z.string().trim().max(100).optional(), // username or email, never the display name (AC2)
  status: AdminUserStatusFilter.default('all'),
});
export type AdminUserListQuery = z.input<typeof AdminUserListQuery>;
export type AdminUserListParams = z.output<typeof AdminUserListQuery>;

// The lock as stands now: until null = permanent (CR-29).
export const AdminUserSuspension = z.object({
  until: z.iso.datetime().nullable(),
  reason: ReportReason.nullable(),
});
export type AdminUserSuspension = z.infer<typeof AdminUserSuspension>;

// What the "Trạng thái" cell and the panel read; the lock is kept apart from the status (A2).
const state = {
  account_status: z.enum(['active', 'pending_deletion']),
  suspension: AdminUserSuspension.nullable(),
  deletion_at: z.iso.datetime().nullable(), // pending deletion: purged then (REQ-AUTH-10)
};

export const AdminUserRow = z.object({
  id: SnowflakeId,
  username: z.string(),
  email: z.string().nullable(),
  avatar: AvatarUrls.nullable(),
  ...state,
  created_at: z.iso.datetime(),
  last_active_on: z.iso.date().nullable(), // YYYY-MM-DD, Vietnam
  open_reports: z.number().int().min(0),
});
export type AdminUserRow = z.infer<typeof AdminUserRow>;

export const AdminUserListResponse = adminPage(AdminUserRow);
export type AdminUserListResponse = z.infer<typeof AdminUserListResponse>;

export const AdminUserServer = z.object({
  id: SnowflakeId,
  name: z.string(),
  icon_url: z.string().nullable(),
  role: z.enum(['owner', 'member']),
  member_count: z.number().int(),
  joined_at: z.iso.datetime(),
});
export type AdminUserServer = z.infer<typeof AdminUserServer>;

export const AdminUserDetail = z.discriminatedUnion('deleted', [
  z.object({
    deleted: z.literal(false),
    id: SnowflakeId,
    username: z.string(),
    email: z.string().nullable(),
    display_name: z.string().nullable(),
    avatar: AvatarUrls.nullable(),
    bio: z.string().nullable(),
    profile_updated_at: z.iso.datetime().nullable(),
    ...state,
    created_at: z.iso.datetime(),
    last_active_on: z.iso.date().nullable(),
    open_reports: z.array(AdminReportRow), // oldest first, as in the queue
    handled_reports: z.number().int().min(0), // "Xem {n} việc đã xử lý về …"
    history: z.array(AdminHistoryItem), // newest first, unsuspends included
    servers: z.array(AdminUserServer), // owned first, then the newest joined
    // The lock in place handed servers on: unlocking does not give them back (AC1)
    owner_passed_on: z.boolean(),
    // REQ-SAFE-02: what a permanent lock hands on, oldest first (#34 C15)
    owned_servers: z.array(z.object({ id: SnowflakeId, name: z.string() })),
  }),
  // REQ-ADMIN-04: a purged account keeps only the admin actions (no profile, no email).
  z.object({
    deleted: z.literal(true),
    id: SnowflakeId,
    deleted_at: z.iso.datetime().nullable(),
    deletion_requested_at: z.iso.datetime().nullable(),
    history: z.array(AdminHistoryItem),
  }),
]);
export type AdminUserDetail = z.infer<typeof AdminUserDetail>;
export type AdminLiveUser = Extract<AdminUserDetail, { deleted: false }>;

// REQ-ADMIN-04 AC5: the state the admin saw; another admin's lock, an unlock, a lock running
// out or a deletion request since → 40910, nothing done.
export const AdminUserSeen = z.object({
  account_status: z.enum(['active', 'pending_deletion']),
  suspended_until: z.iso.datetime().nullable(),
  suspended: z.boolean(),
});
export type AdminUserSeen = z.infer<typeof AdminUserSeen>;

const toUser = {
  seen: AdminUserSeen,
  note: adminText(ADMIN_NOTE_MAX),
  reason: ReportReason,
  message: adminText(ADMIN_MESSAGE_MAX),
};

export const AdminUserSuspendRequest = z.object({
  ...toUser,
  duration: SuspensionDuration,
});
export type AdminUserSuspendRequest = z.input<typeof AdminUserSuspendRequest>;
export type AdminUserSuspendBody = z.output<typeof AdminUserSuspendRequest>;

export const AdminUserResetProfileRequest = z.object(toUser);
export type AdminUserResetProfileRequest = z.input<
  typeof AdminUserResetProfileRequest
>;
export type AdminUserResetProfileBody = z.output<
  typeof AdminUserResetProfileRequest
>;

export const AdminUserUnsuspendRequest = z.object({
  seen: AdminUserSeen,
  note: adminText(ADMIN_NOTE_MAX),
});
export type AdminUserUnsuspendRequest = z.input<
  typeof AdminUserUnsuspendRequest
>;
export type AdminUserUnsuspendBody = z.output<typeof AdminUserUnsuspendRequest>;

// The page as it is after the action; the receipt is the history item `log_id` names.
export const AdminUserActionResult = z.object({
  user: AdminUserDetail,
  log_id: SnowflakeId,
});
export type AdminUserActionResult = z.infer<typeof AdminUserActionResult>;

import { Injectable, Logger } from '@nestjs/common';
import {
  ACCOUNT_DELETION_DAYS,
  AdminReportListQuery,
  ErrorCode,
  type AdminLiveUser,
  type AdminUserActionResult,
  type AdminUserDetail,
  type AdminUserListParams,
  type AdminUserListResponse,
  type AdminUserResetProfileBody,
  type AdminUserSeen,
  type AdminUserSuspendBody,
  type AdminUserUnsuspendBody,
} from '@nezfocus/shared';
import { AppError } from '../../../common/app-error.js';
import { Clock } from '../../../common/clock.js';
import { KeyValueStore } from '../../../redis/key-value-store.js';
import { avatarUrls, serverIconUrl } from '../../attachments/media.js';
import { NotificationService } from '../../notifications/notification-service.js';
import { ProfileService } from '../../users/profile.service.js';
import { isSuspended } from '../../users/suspension.js';
import type { UserRow } from '../../users/users.schema.js';
import { AccountSuspensionService } from '../moderation/account-suspension.service.js';
import { PlatformAuditLog } from '../moderation/platform-audit-log.js';
import {
  AdminReportsRepository,
  COUNTED_ACTIONS,
} from '../reports/admin-reports.repository.js';
import {
  AdminReportsService,
  historyItem,
  suspensionOf,
} from '../reports/admin-reports.service.js';
import { AdminUsersRepository } from './admin-users.repository.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const ACTING_SECONDS = 60;
// The user page lists unsuspends too (W2 "Lịch sử xử lý").
const PAGE_HISTORY = [...COUNTED_ACTIONS, 'USER_UNSUSPEND'] as const;

const notFound = () => new AppError(ErrorCode.NotFound, 'Unknown user');
// REQ-ADMIN-04 AC5: nothing done; the page reads the user again.
const changed = () =>
  new AppError(
    ErrorCode.AdminSubjectChanged,
    'The user changed since the page was opened',
  );

type State = Pick<
  AdminLiveUser,
  'account_status' | 'suspension' | 'deletion_at'
>;

const deletionAt = (u: Pick<UserRow, 'deletionRequestedAt'>) =>
  u.deletionRequestedAt
    ? new Date(
        u.deletionRequestedAt.getTime() + ACCOUNT_DELETION_DAYS * DAY_MS,
      ).toISOString()
    : null;

const stateOf = (
  u: Pick<
    UserRow,
    | 'accountStatus'
    | 'deletionRequestedAt'
    | 'suspendedAt'
    | 'suspendedUntil'
    | 'suspensionReason'
  >,
  now: Date,
): State => ({
  account_status:
    u.accountStatus === 'pending_deletion' ? 'pending_deletion' : 'active',
  suspension: suspensionOf(u, now),
  deletion_at: u.accountStatus === 'pending_deletion' ? deletionAt(u) : null,
});

// REQ-ADMIN-04: the user list and page of the admin web (W2), and what an admin does from there.
// Locking or resetting here closes no report (unlike the queue, REQ-SAFE-01).
@Injectable()
export class AdminUsersService {
  private readonly logger = new Logger(AdminUsersService.name);

  constructor(
    private readonly repo: AdminUsersRepository,
    private readonly reportsRepo: AdminReportsRepository,
    private readonly reports: AdminReportsService,
    private readonly suspensions: AccountSuspensionService,
    private readonly profiles: ProfileService,
    private readonly notifications: NotificationService,
    private readonly audit: PlatformAuditLog,
    private readonly store: KeyValueStore,
    private readonly clock: Clock,
  ) {}

  async list(p: AdminUserListParams): Promise<AdminUserListResponse> {
    const now = this.clock.now();
    const { rows, total } = await this.repo.page(p, now);
    return {
      items: rows.map((u) => ({
        id: u.id.toString(),
        username: u.username!,
        email: u.email,
        avatar: avatarUrls(u.avatarKey),
        ...stateOf(u, now),
        created_at: u.createdAt.toISOString(),
        last_active_on: u.lastActiveOn,
        open_reports: u.openReports,
      })),
      total,
      page: p.page,
      page_size: p.page_size,
    };
  }

  async detail(id: bigint): Promise<AdminUserDetail> {
    const u = await this.repo.user(id);
    if (!u?.username && u?.accountStatus !== 'deleted') throw notFound();
    const history = (await this.reportsRepo.history(id, PAGE_HISTORY)).map(
      historyItem,
    );
    if (u.accountStatus === 'deleted')
      return {
        deleted: true,
        id: id.toString(),
        deleted_at: deletionAt(u) ?? u.updatedAt.toISOString(),
        deletion_requested_at: u.deletionRequestedAt?.toISOString() ?? null,
        history,
      };
    const now = this.clock.now();
    const subject = id.toString();
    const locked = isSuspended(u, now);
    const [open, handled, servers, passedOn] = await Promise.all([
      this.reports.list(
        AdminReportListQuery.parse({
          status: 'open',
          scope: 'all',
          subject,
          page_size: 100,
        }),
      ),
      this.reports.list(
        AdminReportListQuery.parse({
          status: 'handled',
          scope: 'all',
          subject,
          page_size: 25,
        }),
      ),
      this.repo.servers(id),
      locked && u.suspendedAt
        ? this.repo.passedOnSince(id, u.suspendedAt)
        : Promise.resolve(false),
    ]);
    const owned = servers
      .filter((s) => s.ownerId === id)
      .sort((a, b) => Number(a.id - b.id)); // #34 C15: oldest first (Snowflake order)
    return {
      deleted: false,
      id: subject,
      username: u.username!,
      email: u.email,
      display_name: u.displayName,
      avatar: avatarUrls(u.avatarKey),
      bio: u.bio,
      profile_updated_at: u.profileUpdatedAt?.toISOString() ?? null,
      ...stateOf(u, now),
      created_at: u.createdAt.toISOString(),
      last_active_on: u.lastActiveOn,
      open_reports: open.items,
      handled_reports: handled.total,
      history,
      servers: servers.map((s) => ({
        id: s.id.toString(),
        name: s.name,
        icon_url: serverIconUrl(s.iconKey),
        role: s.ownerId === id ? 'owner' : 'member',
        member_count: s.memberCount,
        joined_at: s.joinedAt.toISOString(),
      })),
      owner_passed_on: passedOn,
      owned_servers: owned.map((s) => ({ id: s.id.toString(), name: s.name })),
    };
  }

  // REQ-SAFE-02 from the user page; an account pending deletion can be locked too (E0, AC4).
  suspend(adminId: bigint, id: bigint, body: AdminUserSuspendBody) {
    return this.acting(adminId, id, body.seen, async (u) => {
      const told = { reason: body.reason, message: body.message ?? null };
      const lock = await this.suspensions.suspend(id, {
        duration: body.duration,
        ...told,
      });
      if (!lock) throw notFound();
      const until = lock.until?.toISOString() ?? null;
      return this.audit.record({
        adminId,
        actionType: 'USER_SUSPEND',
        targetType: 'user',
        targetId: id,
        reportTargetId: null,
        note: body.note ?? null,
        details: {
          user_id: id.toString(),
          username: u.username,
          ...told,
          duration: body.duration,
          until,
          ...(lock.previousUntil !== undefined && {
            previous_until: lock.previousUntil?.toISOString() ?? null,
          }),
          message_deleted: false,
          servers_deleted: lock.servers
            .filter((s) => !s.heirId)
            .map((s) => s.serverId.toString()),
        },
      });
    });
  }

  // "Mở khóa": no inbox item or email (REQ-ADMIN-04 W2); a lock that ran out meanwhile is 40910
  // and leaves no history (D1).
  unsuspend(adminId: bigint, id: bigint, body: AdminUserUnsuspendBody) {
    return this.acting(adminId, id, body.seen, async (u) => {
      await this.suspensions.unsuspend(id);
      return this.audit.record({
        adminId,
        actionType: 'USER_UNSUSPEND',
        targetType: 'user',
        targetId: id,
        reportTargetId: null,
        note: body.note ?? null,
        details: {
          user_id: id.toString(),
          username: u.username,
          // REQ-ADMIN-06 "Mở trước hạn {…}": the end the lock had; null = permanent.
          previous_until: u.suspendedUntil?.toISOString() ?? null,
        },
      });
    });
  }

  // The profile goes with the account when pending deletion: not reset (spec W2 E0).
  resetProfile(adminId: bigint, id: bigint, body: AdminUserResetProfileBody) {
    return this.acting(adminId, id, body.seen, async (u) => {
      if (u.accountStatus === 'pending_deletion')
        throw new AppError(ErrorCode.ValidationError, 'Invalid request', {
          action: [
            {
              code: 'ACCOUNT_PENDING_DELETION',
              message: 'The profile goes with the account',
            },
          ],
        });
      const told = { reason: body.reason, message: body.message ?? null };
      if (!(await this.profiles.reset(id))) throw notFound();
      await this.notifications
        .create(id, 'profile_reset', told)
        .catch((err: unknown) => this.logger.error(`profile_reset ${id}`, err));
      return this.audit.record({
        adminId,
        actionType: 'PROFILE_RESET',
        targetType: 'user',
        targetId: id,
        reportTargetId: null,
        note: body.note ?? null,
        details: { user_id: id.toString(), username: u.username, ...told },
      });
    });
  }

  // One action at a time per user, checked against what the admin saw (AC5: no second lock).
  private async acting(
    adminId: bigint,
    id: bigint,
    seen: AdminUserSeen,
    work: (u: UserRow) => Promise<bigint>,
  ): Promise<AdminUserActionResult> {
    const key = `admin-user-acting:${id}`;
    if (!(await this.store.setIfAbsent(key, String(adminId), ACTING_SECONDS)))
      throw changed();
    let logId: bigint;
    try {
      const u = await this.repo.user(id);
      if (!u?.username || u.accountStatus === 'deleted') throw notFound();
      if (!sameState(u, seen, this.clock.now())) throw changed();
      logId = await work(u);
    } finally {
      await this.store.delete(key);
    }
    return {
      user: await this.detail(id),
      log_id: logId.toString(),
    };
  }
}

const sameState = (u: UserRow, seen: AdminUserSeen, now: Date) => {
  const locked = isSuspended(u, now);
  const status =
    u.accountStatus === 'pending_deletion' ? 'pending_deletion' : 'active';
  return (
    status === seen.account_status &&
    locked === seen.suspended &&
    (!locked ||
      (u.suspendedUntil?.toISOString() ?? null) === seen.suspended_until)
  );
};

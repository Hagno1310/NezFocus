import { Injectable } from '@nestjs/common';
import {
  addDays,
  localDateIn,
  SERVER_RESTORE_DAYS,
  type AdminAuditActor,
  type AdminAuditItem,
  type AdminAuditLogPage,
  type AdminAuditLogQuery,
  type AdminAuditRange,
  type AdminAuditTarget,
  type ReportReason,
  type SuspensionDuration,
} from '@nezfocus/shared';
import { Clock } from '../../../common/clock.js';
import { ADMIN_TIMEZONE } from '../../users/activity-recorder.js';
import {
  AdminAuditRepository,
  type AuditFilter,
  type AuditRow,
} from './admin-audit.repository.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const RANGE_DAYS: Record<AdminAuditRange, number> = {
  today: 1,
  '7d': 7,
  '30d': 30,
};

// Vietnam has kept +07:00 all year since 1975, so a day starts at a fixed offset.
const dayStart = (day: string) => new Date(`${day}T00:00:00+07:00`);

// What the writers put in details (admin-reports, admin-users, admin-servers, the CLI menu,
// account-suspension). Old rows may lack a key: each is read as missing.
type LogDetails = {
  username?: string;
  reason?: ReportReason;
  message?: string | null;
  duration?: SuspensionDuration;
  until?: string | null;
  previous_until?: string | null;
  message_deleted?: boolean;
  server_name?: string;
  members_lost?: number;
  closed_reports?: number;
  email?: string;
  display_name?: string;
  old_name?: string;
  new_name?: string;
};

type Person = { username: string | null; status: string | null };
const usernameOf = (p: Person) => (p.status === 'deleted' ? null : p.username);

@Injectable()
export class AdminAuditService {
  constructor(
    private readonly repo: AdminAuditRepository,
    private readonly clock: Clock,
  ) {}

  // REQ-ADMIN-06: newest first; `entry` moves to the page holding it (the receipt's link).
  async list(q: AdminAuditLogQuery): Promise<AdminAuditLogPage> {
    const where = this.repo.where(this.filter(q));
    const before =
      q.entry !== undefined
        ? await this.repo.rowsBefore(where, BigInt(q.entry))
        : null;
    const page =
      before === null ? q.page : Math.floor(before / q.page_size) + 1;
    const [total, rows] = await Promise.all([
      this.repo.total(where),
      this.repo.page(where, (page - 1) * q.page_size, q.page_size),
    ]);
    const now = this.clock.now();
    return {
      items: rows.map((r) => this.item(r, now)),
      total,
      page,
      page_size: q.page_size,
      entry: before === null ? null : q.entry!,
    };
  }

  private filter(q: AdminAuditLogQuery): AuditFilter {
    const f: AuditFilter = {};
    if (q.actor === 'cli' || q.actor === 'system') f.actor = q.actor;
    else if (q.actor) f.actor = { admin: BigInt(q.actor.slice(6)) };
    if (q.action) f.actions = q.action;
    if (q.range) {
      const today = localDateIn(this.clock.now().getTime(), ADMIN_TIMEZONE);
      f.since = dayStart(addDays(today, -(RANGE_DAYS[q.range] - 1)));
    } else if (q.from && q.to) {
      f.since = dayStart(q.from);
      f.before = dayStart(addDays(q.to, 1));
    }
    return f;
  }

  private item(r: AuditRow, now: Date): AdminAuditItem {
    const { log } = r;
    const d = (log.details ?? {}) as LogDetails;
    const action = log.actionType;
    const actor: AdminAuditActor = log.adminId
      ? { kind: 'admin', id: log.adminId.toString(), name: r.actorName ?? '' }
      : action.startsWith('ADMIN_')
        ? { kind: 'cli' }
        : { kind: 'system' };
    const closed = log.reportTargetId !== null ? r.reportCount : null;
    return {
      id: log.id.toString(),
      at: log.createdAt.toISOString(),
      actor,
      action,
      duration: d.duration ?? null,
      message_deleted: d.message_deleted ?? action === 'MESSAGE_DELETE',
      target: this.target(r, d, now),
      case_no: r.caseNo ?? null,
      reason: d.reason ?? null,
      message: d.message ?? null,
      note: log.note ?? null,
      details: {
        until: action === 'USER_SUSPEND' ? (d.until ?? null) : null,
        previous_until:
          action === 'USER_UNSUSPEND' ? (d.previous_until ?? null) : null,
        // ponytail: a removal counts the cases it closed (closed_reports holds no report
        // count); store the reports in details to count them alike.
        reports_closed:
          action === 'SERVER_REMOVE'
            ? (closed === null ? 0 : 1) + (d.closed_reports ?? 0)
            : closed,
        members_lost: d.members_lost ?? null,
        from_owner: r.fromOwner ? usernameOf(r.fromOwner) : null,
        to_owner: r.toOwner ? usernameOf(r.toOwner) : null,
        old_name: d.old_name ?? null,
        new_name: d.new_name ?? null,
        email: action === 'ADMIN_CREATE' ? (d.email ?? null) : null,
        display_name: d.display_name ?? null,
      },
    };
  }

  private target(r: AuditRow, d: LogDetails, now: Date): AdminAuditTarget {
    const { log } = r;
    const id = log.targetId.toString();
    switch (log.targetType) {
      case 'user':
        return {
          type: 'user',
          id,
          username: r.user ? usernameOf(r.user) : null,
          profile: log.actionType === 'REPORT_DISMISS',
        };
      case 'message':
        return {
          type: 'message',
          id,
          author_id: r.author?.id.toString() ?? null,
          author: r.author ? usernameOf(r.author) : null,
        };
      case 'server': {
        const s = r.server;
        // Purged after the Owner's delete: no page; after an admin's removal: still open (A14).
        const purged =
          !s ||
          (!s.removedAt &&
            !!s.deletedAt &&
            s.deletedAt.getTime() + SERVER_RESTORE_DAYS * DAY_MS <=
              now.getTime());
        return {
          type: 'server',
          id,
          name: d.server_name ?? s?.name ?? '',
          link: !purged,
        };
      }
      case 'admin':
        return { type: 'admin', id, email: r.targetEmail ?? d.email ?? '' };
    }
  }
}

import { Injectable, Logger } from '@nestjs/common';
import {
  adminReportFilePath,
  ErrorCode,
  Permission,
  type AdminAccountList,
  type AdminReportActionBody,
  type AdminHistoryItem,
  type AdminOnlyReason,
  type AdminReceipt,
  type AdminReportCounts,
  type AdminReportCurrent,
  type AdminReportDetail,
  type AdminReportFilter,
  type AdminReportHandler,
  type AdminReportListQuery,
  type AdminReportListResponse,
  type AdminReportPerson,
  type AdminReportPlace,
  type AdminReportRow,
  type AdminSubjectAccount,
  type AttachmentVariant,
  type ReportOutcome,
  type ReportReason,
  type ServerRemovedData,
  type SuspensionDuration,
} from '@nezfocus/shared';
import { AppError } from '../../../common/app-error.js';
import { Clock } from '../../../common/clock.js';
import { avatarUrls, serverIconUrl } from '../../attachments/media.js';
import { AuthMailer } from '../../auth/auth-mailer.js';
import { MessageActionsService } from '../../messaging/message-actions.service.js';
import { NotificationService } from '../../notifications/notification-service.js';
import { PermissionService } from '../../permissions/permission.service.js';
import { reasonsOf, toEvidence } from '../../safety/report-views.js';
import { ReportsRepository } from '../../safety/reports.repository.js';
import type {
  ReportRow,
  ReportTargetRow,
} from '../../safety/reports.schema.js';
import {
  ReportsService,
  type ReportDecision,
} from '../../safety/reports.service.js';
import { ServerLifecycleService } from '../../servers/server-lifecycle.service.js';
import { ObjectStorage } from '../../storage/object-storage.js';
import { ProfileService } from '../../users/profile.service.js';
import { isSuspended } from '../../users/suspension.js';
import { UsersRepository } from '../../users/users.repository.js';
import { AccountSuspensionService } from '../moderation/account-suspension.service.js';
import {
  PlatformAuditLog,
  type PlatformAuditEntry,
} from '../moderation/platform-audit-log.js';
import { AdminReportsRepository } from './admin-reports.repository.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const READ_URL_SECONDS = 10 * 60;

const notFound = (what: string) => new AppError(ErrorCode.NotFound, what);
const invalid = (field: string, code: string, message: string) =>
  new AppError(ErrorCode.ValidationError, 'Invalid request', {
    [field]: [{ code, message }],
  });
const changed = () =>
  new AppError(
    ErrorCode.ReportTargetChanged,
    'The case changed since it was opened',
  );

type Action = AdminReportActionBody['action'];
type LogBase = Pick<PlatformAuditEntry, 'adminId' | 'reportTargetId' | 'note'>;

// REQ-ADMIN-03 "Hành động": what each kind of target allows.
const ALLOWED: Record<ReportTargetRow['targetType'], Action[]> = {
  message: ['dismiss', 'delete_message', 'suspend'],
  user: ['dismiss', 'reset_profile', 'suspend'],
  server: ['dismiss', 'remove_server'],
};

// The decision plus its platform_audit_logs row, written once the case is closed.
type Outcome = ReportDecision & { log: PlatformAuditEntry };

type Person = Awaited<ReturnType<AdminReportsRepository['people']>>[number];
type ServerInfo = Awaited<
  ReturnType<AdminReportsRepository['servers']>
>[number];
type HistoryRow = Awaited<
  ReturnType<AdminReportsRepository['history']>
>[number];
type LogDetails = {
  reason?: ReportReason;
  message?: string | null;
  duration?: SuspensionDuration;
  message_deleted?: boolean;
};

// What one page of rows needs, read once for the page.
type Lookup = {
  reports: Map<bigint, ReportRow[]>;
  people: Map<bigint, Person>;
  servers: Map<bigint, ServerInfo>;
  channels: Map<bigint, string | null>;
  dms: Map<bigint, { userId: bigint; username: string | null }[]>;
  admins: Map<bigint, string>;
  moderatorSubjects: Set<bigint>; // targets whose subject moderates the server
};

const usernameOf = (p: Person | undefined) =>
  p && p.accountStatus !== 'deleted' ? p.username : null;

export const suspensionOf = (
  p: Pick<Person, 'suspendedAt' | 'suspendedUntil' | 'suspensionReason'>,
  now: Date,
): AdminSubjectAccount['suspension'] =>
  isSuspended(p, now)
    ? {
        until: p.suspendedUntil?.toISOString() ?? null,
        reason: p.suspensionReason ?? null,
      }
    : null;

// REQ-ADMIN-03 "Ưu tiên": over 24 hours from the first report, to the second (spec W1).
export const isOverdue = (
  t: Pick<
    ReportTargetRow,
    'status' | 'serverId' | 'adminOnly' | 'firstReportedAt'
  >,
  now: Date,
) =>
  t.status === 'open' &&
  t.serverId !== null &&
  !t.adminOnly &&
  now.getTime() - t.firstReportedAt.getTime() > DAY_MS;

@Injectable()
export class AdminReportsService {
  private readonly logger = new Logger(AdminReportsService.name);

  constructor(
    private readonly repo: AdminReportsRepository,
    private readonly reports: ReportsRepository,
    private readonly decisions: ReportsService,
    private readonly permissions: PermissionService,
    private readonly storage: ObjectStorage,
    private readonly messageActions: MessageActionsService,
    private readonly suspensions: AccountSuspensionService,
    private readonly profiles: ProfileService,
    private readonly lifecycle: ServerLifecycleService,
    private readonly users: UsersRepository,
    private readonly notifications: NotificationService,
    private readonly mailer: AuthMailer,
    private readonly audit: PlatformAuditLog,
    private readonly clock: Clock,
  ) {}

  async list(query: AdminReportListQuery): Promise<AdminReportListResponse> {
    const { page, page_size, ...filter } = query;
    const now = this.clock.now();
    const [{ rows, total }, notDue] = await Promise.all([
      this.repo.page(filter, now, page, page_size),
      filter.scope === 'needs_admin'
        ? this.repo.notDue(filter, now)
        : Promise.resolve(null),
    ]);
    const lookup = await this.lookup(rows);
    return {
      items: rows.map((t) => this.row(t, lookup, now)),
      total,
      page,
      page_size,
      not_due_count: notDue,
    };
  }

  async caseNos(filter: AdminReportFilter) {
    return { case_nos: await this.repo.caseNos(filter, this.clock.now()) };
  }

  async counts(): Promise<AdminReportCounts> {
    const { needsAdmin, open } = await this.repo.counts(this.clock.now());
    return { needs_admin: needsAdmin, open };
  }

  async admins(): Promise<AdminAccountList> {
    const rows = await this.repo.admins();
    return {
      admins: rows.map((a) => ({
        id: a.id.toString(),
        name: a.name,
        disabled: a.disabledAt !== null,
      })),
    };
  }

  async fileUrl(
    caseNo: number,
    attachmentId: bigint,
    variant: AttachmentVariant,
  ): Promise<string> {
    const target = await this.repo.byCaseNo(caseNo);
    if (!target) throw notFound('Unknown case');
    const image = await this.reports.heldImage(target.id, attachmentId);
    const key =
      variant === 'original' ? image?.storageKey : image?.thumbnailKey;
    if (!key) throw notFound('Unknown attachment');
    return this.storage.presignGet(key, READ_URL_SECONDS);
  }

  async detail(caseNo: number): Promise<AdminReportDetail> {
    const target = await this.repo.byCaseNo(caseNo);
    if (!target) throw notFound('Unknown case');
    return this.toDetail(target);
  }

  // REQ-ADMIN-03 AC1–AC4, AC9: one decision under the moderators' lock, one log row.
  async act(
    adminId: bigint,
    caseNo: number,
    body: AdminReportActionBody,
  ): Promise<AdminReportDetail> {
    const found = await this.repo.byCaseNo(caseNo);
    if (!found) throw notFound('Unknown case');
    const logs: PlatformAuditEntry[] = [];
    const closed = await this.decisions.decide(found.id, adminId, async (t) => {
      const outcome = await this.carryOut(adminId, t, body);
      logs.push(outcome.log);
      return outcome;
    });
    const [log] = logs;
    // CR-29 A10: the web reads the case again for the other person's receipt.
    if (!closed || !log)
      throw new AppError(ErrorCode.Conflict, 'This case has been handled');
    if (body.action === 'remove_server') {
      const others = await this.decisions.closeRemovedServer(
        closed.targetId,
        adminId,
      );
      log.details = { ...log.details, closed_reports: others };
    }
    await this.audit.record(log);
    return this.toDetail(closed);
  }

  private async carryOut(
    adminId: bigint,
    t: ReportTargetRow,
    body: AdminReportActionBody,
  ): Promise<Outcome> {
    if (!ALLOWED[t.targetType].includes(body.action))
      throw invalid('action', 'NOT_FOR_TARGET', `Not for a ${t.targetType}`);
    const exists =
      t.targetType === 'message'
        ? await this.reports.messageExists(t.targetId)
        : null;
    const count = (await this.reports.reportsOf([t.id])).length;
    // CR-29 A9: a report came in or the message went since the admin looked → nothing done.
    if (body.seen.report_count !== count || body.seen.message_exists !== exists)
      throw changed();
    const base: LogBase = {
      adminId,
      reportTargetId: t.id,
      note: body.note ?? null,
    };
    const actioned = (actions: ReportOutcome[]): ReportDecision => ({
      status: 'actioned',
      handledBy: adminId,
      via: 'admin',
      actions,
    });

    if (body.action === 'dismiss')
      return {
        status: 'dismissed',
        handledBy: adminId,
        via: 'admin',
        actions: [{ type: 'dismiss' }],
        log: {
          ...base,
          actionType: 'REPORT_DISMISS',
          targetType: t.targetType,
          targetId: t.targetId,
        },
      };

    if (body.action === 'delete_message') {
      if (!exists) throw invalid('action', 'MESSAGE_DELETED', 'Already gone');
      await this.deleteMessage(t);
      return {
        ...actioned([{ type: 'delete_message' }]),
        log: {
          ...base,
          actionType: 'MESSAGE_DELETE',
          targetType: 'message',
          targetId: t.targetId,
          details: { user_id: t.subjectId?.toString() ?? null },
        },
      };
    }

    if (body.action === 'remove_server')
      return {
        ...actioned([{ type: 'remove_server' }]),
        log: await this.removeServer(t, body, base),
      };

    const subjectId = t.subjectId;
    if (!subjectId) throw invalid('action', 'NO_PERSON', 'Nobody to act on');
    const subject = await this.users.findById(subjectId);
    // REQ-ADMIN-03: an account pending deletion or purged is neither locked nor reset here.
    if (subject?.accountStatus !== 'active')
      throw invalid(
        'action',
        subject?.accountStatus === 'pending_deletion'
          ? 'ACCOUNT_PENDING_DELETION'
          : 'ACCOUNT_DELETED',
        'This account cannot be acted on',
      );
    const told = { reason: body.reason, message: body.message ?? null };

    if (body.action === 'reset_profile') {
      await this.profiles.reset(subjectId);
      await this.notifications
        .create(subjectId, 'profile_reset', told)
        .catch((err: unknown) =>
          this.logger.error(`profile_reset ${subjectId}`, err),
        );
      return {
        ...actioned([{ type: 'reset_profile' }]),
        log: {
          ...base,
          actionType: 'PROFILE_RESET',
          targetType: 'user',
          targetId: subjectId,
          details: { user_id: subjectId.toString(), ...told },
        },
      };
    }

    if (body.delete_message && !exists)
      throw invalid('delete_message', 'MESSAGE_DELETED', 'Already gone');
    // AC4: the message first, so a delete that fails locks nobody.
    if (body.delete_message) await this.deleteMessage(t);
    const lock = await this.suspensions.suspend(subjectId, {
      duration: body.duration,
      ...told,
      reportTargetId: t.id,
    });
    if (!lock) throw invalid('action', 'ACCOUNT_DELETED', 'Unknown account');
    const until = lock.until?.toISOString() ?? null;
    return {
      ...actioned([
        ...(body.delete_message ? [{ type: 'delete_message' as const }] : []),
        { type: 'suspend', duration: body.duration, until },
      ]),
      log: {
        ...base,
        actionType: 'USER_SUSPEND',
        targetType: 'user',
        targetId: subjectId,
        details: {
          user_id: subjectId.toString(),
          ...told,
          duration: body.duration,
          until,
          ...(lock.previousUntil !== undefined && {
            previous_until: lock.previousUntil?.toISOString() ?? null,
          }),
          message_deleted: body.delete_message,
          servers_deleted: lock.servers
            .filter((s) => !s.heirId)
            .map((s) => s.serverId.toString()),
        },
      },
    };
  }

  private async deleteMessage(t: ReportTargetRow) {
    const done = await this.messageActions.removeAsAdmin(
      { id: t.channelId!, serverId: t.serverId },
      t.targetId,
    );
    // Its author deleted it between the check above and now.
    if (!done) throw changed();
  }

  // REQ-ADMIN-05: soft-deleted like the Owner's delete, never restored; the Owner is told twice.
  private async removeServer(
    t: ReportTargetRow,
    body: Extract<AdminReportActionBody, { action: 'remove_server' }>,
    base: LogBase,
  ): Promise<PlatformAuditEntry> {
    const [server] = await this.repo.servers([t.targetId]);
    if (!server || server.removedAt)
      throw invalid('action', 'SERVER_REMOVED', 'Already removed');
    if (body.confirm_name.trim() !== server.name)
      throw new AppError(
        ErrorCode.AdminSubjectChanged,
        'The server name changed',
        { confirm_name: [{ code: 'NAME_CHANGED', message: server.name }] },
      );
    const removed = await this.lifecycle.remove(server.id);
    if (!removed) throw invalid('action', 'SERVER_REMOVED', 'Already removed');
    const told: ServerRemovedData = {
      server_id: server.id.toString(),
      server_name: server.name,
      reason: body.reason,
      message: body.message ?? null,
    };
    await this.tellOwner(server.ownerId, told);
    return {
      ...base,
      actionType: 'SERVER_REMOVE',
      targetType: 'server',
      targetId: server.id,
      details: {
        user_id: server.ownerId.toString(),
        ...told,
        members_lost: removed.members,
        owner_deleted_at: server.deletedAt?.toISOString() ?? null,
      },
    };
  }

  private async tellOwner(ownerId: bigint, told: ServerRemovedData) {
    await this.notifications
      .create(ownerId, 'server_removed', told)
      .catch((err: unknown) =>
        this.logger.error(`server_removed ${ownerId}`, err),
      );
    const owner = await this.users.findById(ownerId);
    if (owner?.email && owner.accountStatus !== 'deleted')
      await this.mailer
        .sendServerRemoved(owner.email, {
          serverName: told.server_name,
          reason: told.reason,
          message: told.message,
        })
        .catch((err: unknown) =>
          this.logger.error(`server_removed email ${ownerId}`, err),
        );
  }

  private async lookup(targets: ReportTargetRow[]): Promise<Lookup> {
    const personIds = new Set<bigint>();
    const serverIds = new Set<bigint>();
    const adminIds = new Set<bigint>();
    for (const t of targets) {
      if (t.subjectId) personIds.add(t.subjectId);
      if (t.serverId) serverIds.add(t.serverId);
      if (t.handledBy && t.handledVia === 'admin') adminIds.add(t.handledBy);
      else if (t.handledBy) personIds.add(t.handledBy);
    }
    const dmChannels = targets.flatMap((t) =>
      t.targetType === 'message' && !t.serverId && t.channelId
        ? [t.channelId]
        : [],
    );
    const [rows, people, servers, channels, dms, admins] = await Promise.all([
      this.reports.reportsOf(targets.map((t) => t.id)),
      this.repo.people([...personIds]),
      this.repo.servers([...serverIds]),
      this.reports.channelNames(
        targets.flatMap((t) =>
          t.serverId && t.channelId ? [t.channelId] : [],
        ),
      ),
      this.repo.dmRecipients(dmChannels),
      this.repo.adminNames([...adminIds]),
    ]);
    const reports = new Map<bigint, ReportRow[]>();
    for (const r of rows)
      reports.set(r.reportTargetId, [
        ...(reports.get(r.reportTargetId) ?? []),
        r,
      ]);
    const moderatorSubjects = new Set<bigint>();
    for (const t of targets)
      if (t.adminOnly && t.serverId && t.subjectId)
        if (
          await this.permissions.can(
            t.subjectId,
            { serverId: t.serverId },
            Permission.MANAGE_MESSAGES,
          )
        )
          moderatorSubjects.add(t.id);
    return {
      reports,
      people: new Map(people.map((p) => [p.id, p])),
      servers: new Map(servers.map((s) => [s.id, s])),
      channels,
      dms,
      admins,
      moderatorSubjects,
    };
  }

  private person(id: bigint, l: Lookup): AdminReportPerson {
    return { id: id.toString(), username: usernameOf(l.people.get(id)) };
  }

  private place(
    t: ReportTargetRow,
    first: ReportRow,
    l: Lookup,
  ): AdminReportPlace {
    const evidence = first.evidence;
    if (t.targetType === 'server' && evidence.kind === 'server')
      return {
        kind: 'server',
        server_id: t.targetId.toString(),
        server_name: evidence.server.name,
      };
    if (!t.serverId) {
      if (t.targetType === 'user') return { kind: 'outside' };
      const people = l.dms.get(t.channelId!) ?? [];
      const ordered = [
        ...people.filter((p) => p.userId === t.subjectId),
        ...people.filter((p) => p.userId !== t.subjectId),
      ];
      return {
        kind: 'dm',
        between: ordered.map(
          (p) => usernameOf(l.people.get(p.userId)) ?? p.username,
        ),
      };
    }
    const serverName =
      l.servers.get(t.serverId)?.name ??
      (evidence.kind === 'server' ? evidence.server.name : '');
    if (t.targetType === 'user')
      return {
        kind: 'server',
        server_id: t.serverId.toString(),
        server_name: serverName,
      };
    return {
      kind: 'channel',
      server_id: t.serverId.toString(),
      server_name: serverName,
      channel_name:
        l.channels.get(t.channelId!) ??
        (evidence.kind === 'message' ? evidence.channel.name : null),
    };
  }

  private adminOnlyReason(
    t: ReportTargetRow,
    l: Lookup,
  ): AdminOnlyReason | null {
    if (t.targetType === 'server') return 'server';
    if (!t.serverId)
      return t.targetType === 'message' ? 'dm' : 'outside_server';
    if (!t.adminOnly) return null;
    return l.moderatorSubjects.has(t.id) ? 'subject_moderator' : 'no_moderator';
  }

  private handler(t: ReportTargetRow, l: Lookup): AdminReportHandler {
    return t.handledVia === 'admin'
      ? {
          kind: 'admin',
          id: t.handledBy!.toString(),
          name: l.admins.get(t.handledBy!) ?? '',
        }
      : {
          kind: 'moderator',
          id: t.handledBy!.toString(),
          username: usernameOf(l.people.get(t.handledBy!)),
        };
  }

  private row(t: ReportTargetRow, l: Lookup, now: Date): AdminReportRow {
    const mine = l.reports.get(t.id) ?? [];
    const adminOnly = !t.serverId || t.adminOnly;
    const open = t.status === 'open';
    return {
      case_no: t.caseNo,
      target_type: t.targetType,
      status: open ? 'open' : 'handled',
      subject: t.subjectId ? this.person(t.subjectId, l) : null,
      place: this.place(t, mine[0]!, l),
      scope: adminOnly ? 'admin_only' : 'moderated',
      admin_only_reason: this.adminOnlyReason(t, l),
      overdue: isOverdue(t, now),
      report_count: mine.length,
      reasons: reasonsOf(mine),
      first_reported_at: t.firstReportedAt.toISOString(),
      handled:
        !open && t.handledAt && t.handledVia && t.handledBy
          ? {
              by: this.handler(t, l),
              via: t.handledVia,
              at: t.handledAt.toISOString(),
              actions: t.actions ?? [],
            }
          : null,
    };
  }

  private async toDetail(target: ReportTargetRow): Promise<AdminReportDetail> {
    const now = this.clock.now();
    const rows = await this.reports.reportsOf([target.id]);
    const reporterIds = rows.flatMap((r) =>
      r.reporterId ? [r.reporterId] : [],
    );
    const lookup = await this.lookup([target]);
    const reporters = new Map(
      (await this.repo.people(reporterIds)).map((p) => [p.id, p]),
    );
    const row = this.row(target, lookup, now);
    const first = rows[0]!;
    const current = await this.current(target, first);
    const subject = target.subjectId
      ? lookup.people.get(target.subjectId)
      : undefined;
    const account = subject ? await this.account(subject, now) : null;
    const open = target.status === 'open';
    return {
      ...row,
      evidence: toEvidence(first.evidence, (id, variant) =>
        adminReportFilePath(target.caseNo, id, variant),
      ),
      reports: rows.map((r) => ({
        reason: r.reason,
        description: r.description,
        created_at: r.createdAt.toISOString(),
        reporter: r.reporterId
          ? {
              id: r.reporterId.toString(),
              username: usernameOf(reporters.get(r.reporterId)),
            }
          : null,
      })),
      current,
      subject_account: account,
      subject_membership:
        target.subjectId && target.serverId
          ? await this.repo.membership(target.serverId, target.subjectId)
          : null,
      receipt: open ? null : await this.receipt(target, row),
      available_actions: open ? this.actions(target, current, account) : [],
    };
  }

  private async current(
    t: ReportTargetRow,
    first: ReportRow,
  ): Promise<AdminReportCurrent> {
    const takenAt = Date.parse(first.evidence.taken_at);
    if (t.targetType === 'message') {
      const m = await this.repo.message(t.targetId);
      const exists = !!m && !m.deletedAt;
      const edited =
        exists && m.editedAt && m.editedAt.getTime() > takenAt ? m : null;
      return {
        kind: 'message',
        exists,
        edited_at: edited?.editedAt?.toISOString() ?? null,
        content: edited?.content ?? null,
      };
    }
    if (t.targetType === 'user') {
      const [p] = await this.repo.people([t.targetId]);
      const gone = !p || p.accountStatus === 'deleted';
      return {
        kind: 'user',
        changed:
          !gone &&
          !!p.profileUpdatedAt &&
          p.profileUpdatedAt.getTime() > takenAt,
        user: {
          username: gone ? null : p.username,
          display_name: gone ? null : p.displayName,
          avatar: gone ? null : avatarUrls(p.avatarKey),
          bio: gone ? null : p.bio,
        },
      };
    }
    const [s] = await this.repo.servers([t.targetId]);
    const snapshot =
      first.evidence.kind === 'server' ? first.evidence.server : null;
    const iconUrl = s ? serverIconUrl(s.iconKey) : null;
    const [owner] = s ? await this.repo.people([s.ownerId]) : [];
    return {
      kind: 'server',
      changed:
        !!s &&
        !!snapshot &&
        (s.name !== snapshot.name || iconUrl !== snapshot.icon_url),
      server: {
        name: s?.name ?? snapshot?.name ?? '',
        icon_url: iconUrl,
        member_count: s?.memberCount ?? 0,
      },
      owner: s
        ? { id: s.ownerId.toString(), username: usernameOf(owner) }
        : null,
      deleted_at: s?.deletedAt?.toISOString() ?? null,
      removed_at: s?.removedAt?.toISOString() ?? null,
    };
  }

  private async account(p: Person, now: Date): Promise<AdminSubjectAccount> {
    const status =
      p.accountStatus === 'deleted' || p.accountStatus === 'pending_deletion'
        ? p.accountStatus
        : 'active';
    const [owned, history] = await Promise.all([
      status === 'deleted' ? Promise.resolve([]) : this.repo.ownedServers(p.id),
      this.repo.history(p.id),
    ]);
    return {
      id: p.id.toString(),
      username: usernameOf(p),
      status,
      suspension: suspensionOf(p, now),
      owned_servers: owned.map((s) => ({ id: s.id.toString(), name: s.name })),
      history: history.map(historyItem),
    };
  }

  private async receipt(
    t: ReportTargetRow,
    row: AdminReportRow,
  ): Promise<AdminReceipt | null> {
    if (!row.handled) return null;
    const log =
      t.handledVia === 'admin' ? await this.repo.decisionLog(t.id) : undefined;
    const details = (log?.details ?? {}) as LogDetails;
    return {
      by: row.handled.by,
      via: row.handled.via,
      at: row.handled.at,
      actions: row.handled.actions,
      reason: details.reason ?? null,
      message: details.message ?? null,
      note: log?.note ?? null,
      audit_log_id: log?.id.toString() ?? null,
    };
  }

  // REQ-ADMIN-03 "Hành động": by kind of target; an account pending deletion or purged is neither
  // suspended nor reset from a report.
  private actions(
    t: ReportTargetRow,
    current: AdminReportCurrent,
    account: AdminSubjectAccount | null,
  ): AdminReportDetail['available_actions'] {
    const accountBlock =
      account?.status === 'pending_deletion' || account?.status === 'deleted'
        ? account.status
        : null;
    if (t.targetType === 'server')
      return [
        { action: 'dismiss', blocked: null },
        { action: 'remove_server', blocked: null },
      ];
    if (t.targetType === 'user')
      return [
        { action: 'dismiss', blocked: null },
        { action: 'reset_profile', blocked: accountBlock },
        { action: 'suspend', blocked: accountBlock },
      ];
    const exists = current.kind === 'message' && current.exists;
    return [
      { action: 'dismiss', blocked: null },
      { action: 'delete_message', blocked: exists ? null : 'message_deleted' },
      { action: 'suspend', blocked: accountBlock },
    ];
  }
}

const historyItem = (h: HistoryRow): AdminHistoryItem => {
  const d = (h.log.details ?? {}) as LogDetails;
  return {
    id: h.log.id.toString(),
    action: h.log.actionType,
    at: h.log.createdAt.toISOString(),
    admin:
      h.log.adminId && h.adminName
        ? { id: h.log.adminId.toString(), name: h.adminName }
        : null,
    case_no: h.caseNo ?? null,
    duration: d.duration ?? null,
    message_deleted: d.message_deleted ?? h.log.actionType === 'MESSAGE_DELETE',
    reason: d.reason ?? null,
    message: d.message ?? null,
    note: h.log.note ?? null,
  };
};

import { Injectable, Logger } from '@nestjs/common';
import {
  ErrorCode,
  Permission,
  type CreateReportRequest,
  type ReportActionRequest,
  REPORT_CONTEXT_MESSAGES,
  REPORTS_PER_DAY,
  TIMEOUT_LEVELS,
  type AttachmentVariant,
  type ReportHandledVia,
  type ReportListQuery,
  type ReportListResponse,
  type ReportOutcome,
  type ReportPerson,
  type ReportResult,
  type ReportTargetDetail,
  type ReportTargetSummary,
} from '@nezfocus/shared';
import type { z } from 'zod';
import { AppError, rateLimited } from '../../common/app-error.js';
import { Clock } from '../../common/clock.js';
import { SnowflakeGenerator } from '../../common/snowflake.js';
import { KeyValueStore } from '../../redis/key-value-store.js';
import { avatarUrls, serverIconUrl } from '../attachments/media.js';
import { MessageActionsService } from '../messaging/message-actions.service.js';
import { MessagesService } from '../messaging/messages.service.js';
import { NotificationService } from '../notifications/notification-service.js';
import { DbPermissionService } from '../permissions/db-permission.service.js';
import { PermissionService } from '../permissions/permission.service.js';
import { ModerationService } from '../servers/moderation.service.js';
import { ServersRepository } from '../servers/servers.repository.js';
import { ObjectStorage } from '../storage/object-storage.js';
import { localDayOf } from './report-day.js';
import {
  excerptOf,
  heldAttachments,
  reasonsOf,
  toEvidence,
  toStoredMessage,
} from './report-views.js';
import {
  ReportsRepository,
  type NewReportTarget,
  type ReportScope,
} from './reports.repository.js';
import type {
  ReportRow,
  ReportTargetRow,
  StoredEvidence,
} from './reports.schema.js';

type CreateReport = z.output<typeof CreateReportRequest>;
type ReportActionBody = z.output<typeof ReportActionRequest>;

const notFound = (what: string) => new AppError(ErrorCode.NotFound, what);
const invalid = (field: string, code: string, message: string) =>
  new AppError(ErrorCode.ValidationError, 'Invalid request', {
    [field]: [{ code, message }],
  });
const handled = () =>
  new AppError(ErrorCode.Conflict, 'This report has been handled already');

const READ_URL_SECONDS = 10 * 60;
const ACTING_SECONDS = 60;
const DEFAULT_TIMEZONE = 'Asia/Ho_Chi_Minh';
const MODERATOR = Permission.VIEW_CHANNEL | Permission.MANAGE_MESSAGES;

// One decision on a target; #176 (admin) calls ReportsService.close with via = 'admin'.
export type ReportDecision = {
  status: 'actioned' | 'dismissed';
  handledBy: bigint;
  via: ReportHandledVia;
  actions: ReportOutcome[];
};

type Routed = {
  target: Omit<NewReportTarget, 'id' | 'firstReportedAt'>;
  evidence: StoredEvidence;
  held: bigint[];
  // who would see a new target in the server's Báo cáo tab (reports_pending)
  viewers: bigint[];
};

// The Báo cáo screen holds this key while it acts on a target, so the delete it makes
// closes the target as its own decision and not as "đã xóa tin trong kênh".
const actingKey = (targetId: bigint) => `report-acting:${targetId}`;

// REQ-SAFE-01: send, group by target, route, read and handle reports. REQ-NOTIF-05:
// reports_pending, report_reviewed.
@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  constructor(
    private readonly repo: ReportsRepository,
    private readonly messages: MessagesService,
    private readonly messageActions: MessageActionsService,
    private readonly moderation: ModerationService,
    private readonly servers: ServersRepository,
    private readonly permissions: PermissionService,
    private readonly roles: DbPermissionService,
    private readonly notifications: NotificationService,
    private readonly storage: ObjectStorage,
    private readonly store: KeyValueStore,
    private readonly ids: SnowflakeGenerator,
    private readonly clock: Clock,
  ) {}

  // AC10 before AC2: a re-report of a pending target writes nothing and is not counted.
  // AC11: a timeout keeps VIEW_CHANNEL, so a timed-out member still reports.
  async create(reporterId: bigint, body: CreateReport): Promise<void> {
    const routed = await this.route(reporterId, body);
    const targetId = routed.target.targetId;
    const open = await this.repo.openTarget(routed.target.targetType, targetId);
    if (open && (await this.repo.hasReport(open.id, reporterId))) return;

    const now = this.clock.now();
    const day = localDayOf(
      now,
      (await this.repo.timezoneOf(reporterId)) ?? DEFAULT_TIMEZONE,
    );
    if ((await this.repo.countSince(reporterId, day.start)) >= REPORTS_PER_DAY)
      throw rateLimited((day.end.getTime() - now.getTime()) / 1000);

    const { target, created } = await this.repo.add(
      { ...routed.target, id: this.ids.next(), firstReportedAt: now },
      {
        id: this.ids.next(),
        reporterId,
        targetType: routed.target.targetType,
        targetId,
        serverId: routed.target.serverId ?? null,
        reason: body.reason,
        description: body.description ?? null,
        evidence: routed.evidence,
        attachmentIds: routed.held,
        createdAt: now,
      },
    );
    if (created && target.serverId && !target.adminOnly)
      await this.announce(target, routed.viewers, reporterId);
  }

  // Where a report goes (SAFE-01 "Luồng chuyển report", AC4) and what it keeps as evidence.
  private async route(reporterId: bigint, body: CreateReport): Promise<Routed> {
    if (body.target_type === 'message')
      return this.routeMessage(reporterId, body);
    if (body.target_type === 'user') return this.routeProfile(reporterId, body);
    return this.routeServer(reporterId, BigInt(body.server_id));
  }

  // AC3: history() is 40401 for a channel the reporter cannot view. AC1: 5 before, 5 after.
  private async routeMessage(
    reporterId: bigint,
    body: Extract<CreateReport, { target_type: 'message' }>,
  ): Promise<Routed> {
    const channelId = BigInt(body.channel_id);
    const messageId = BigInt(body.message_id);
    const n = REPORT_CONTEXT_MESSAGES;
    const [found] = await this.messages.history(reporterId, channelId, {
      around: body.message_id,
      limit: 1,
    });
    if (found?.id !== body.message_id) throw notFound('Unknown message');
    // CR-28 #44b: own and system messages cannot be reported.
    if (found.type !== 'default')
      throw invalid('message_id', 'SYSTEM_MESSAGE', 'A system message');
    if (found.author.id === String(reporterId))
      throw invalid('message_id', 'OWN_MESSAGE', 'Your own message');
    const [before, after] = await Promise.all([
      this.messages.history(reporterId, channelId, {
        before: body.message_id,
        limit: n,
      }),
      this.messages.history(reporterId, channelId, {
        after: body.message_id,
        limit: n,
      }),
    ]);
    const channel = (await this.servers.findChannel(channelId))!;
    const evidence: StoredEvidence = {
      kind: 'message',
      taken_at: this.clock.now().toISOString(),
      channel: { id: body.channel_id, name: channel.name },
      message_id: body.message_id,
      messages: [...before, found, ...after].map(toStoredMessage),
    };
    const subjectId = BigInt(found.author.id);
    const serverId = channel.serverId;
    const base = {
      targetType: 'message',
      targetId: messageId,
      channelId,
      subjectId,
    };
    // SRS 8.2: a DM report goes to the admin queue only (server_id NULL).
    if (!serverId)
      return {
        target: { ...base, serverId: null, adminOnly: false },
        evidence,
        held: heldAttachments(evidence),
        viewers: [],
      };
    const scope = { channelId };
    const viewers = await this.eligible(serverId, subjectId, (id) =>
      this.permissions.can(id, scope, MODERATOR),
    );
    const subjectModerates = await this.moderates(subjectId, scope);
    return {
      target: {
        ...base,
        serverId,
        adminOnly: subjectModerates || !viewers.length,
      },
      evidence,
      held: heldAttachments(evidence),
      viewers,
    };
  }

  // A profile opened in a server goes to its moderators too; outside a server, admin only.
  private async routeProfile(
    reporterId: bigint,
    body: Extract<CreateReport, { target_type: 'user' }>,
  ): Promise<Routed> {
    const subjectId = BigInt(body.user_id);
    const serverId = body.server_id ? BigInt(body.server_id) : null;
    if (serverId && !(await this.servers.isMember(serverId, reporterId)))
      throw notFound('Unknown server');
    const [person] = await this.repo.people([subjectId]);
    if (!person || person.accountStatus === 'deleted')
      throw notFound('Unknown user');
    if (subjectId === reporterId)
      throw invalid('user_id', 'SELF', 'You cannot report yourself');
    const evidence: StoredEvidence = {
      kind: 'user',
      taken_at: this.clock.now().toISOString(),
      user: { ...this.person(person), bio: person.bio },
    };
    const held = heldAttachments(evidence, [person.avatarKey]);
    const base = {
      targetType: 'user',
      targetId: subjectId,
      channelId: null,
      subjectId,
    };
    if (!serverId)
      return {
        target: { ...base, serverId: null, adminOnly: false },
        evidence,
        held,
        viewers: [],
      };
    const scope = { serverId };
    const viewers = await this.eligible(serverId, subjectId, (id) =>
      this.permissions.can(id, scope, Permission.MANAGE_MESSAGES),
    );
    const subjectModerates = await this.moderates(subjectId, scope);
    return {
      target: {
        ...base,
        serverId,
        adminOnly: subjectModerates || !viewers.length,
      },
      evidence,
      held,
      viewers,
    };
  }

  // A server report goes to the admin queue only (CR-07 #10).
  private async routeServer(
    reporterId: bigint,
    serverId: bigint,
  ): Promise<Routed> {
    const server = await this.servers.summary(serverId);
    if (!server || !(await this.servers.isMember(serverId, reporterId)))
      throw notFound('Unknown server');
    if (server.ownerId === reporterId)
      throw invalid('server_id', 'OWN_SERVER', 'You own this server');
    const evidence: StoredEvidence = {
      kind: 'server',
      taken_at: this.clock.now().toISOString(),
      server: {
        id: serverId.toString(),
        name: server.name,
        icon_url: serverIconUrl(server.iconKey),
        member_count: server.memberCount,
      },
    };
    return {
      target: {
        targetType: 'server',
        targetId: serverId,
        channelId: null,
        subjectId: null,
        serverId: null,
        adminOnly: false,
      },
      evidence,
      held: heldAttachments(evidence, [server.iconKey]),
      viewers: [],
    };
  }

  // AC4 (CR-28 #44a): a moderator or the Owner by role, a running timeout aside.
  private async moderates(
    userId: bigint,
    scope: { serverId: bigint } | { channelId: bigint },
  ) {
    const bits = await this.roles.byRole(userId, scope);
    return (bits & Permission.MANAGE_MESSAGES) === Permission.MANAGE_MESSAGES;
  }

  // Members other than the subject who would see the target now (8.5.2 at read time).
  private async eligible(
    serverId: bigint,
    subjectId: bigint,
    sees: (userId: bigint) => Promise<boolean>,
  ) {
    const out: bigint[] = [];
    for (const id of await this.servers.memberIds(serverId))
      if (id !== subjectId && (await sees(id))) out.push(id);
    return out;
  }

  // REQ-NOTIF-05: reports_pending when a viewer's queue goes from empty to not; the reporter
  // gets none for their own report (CR-28 #44d).
  private async announce(
    target: ReportTargetRow,
    viewers: bigint[],
    reporterId: bigint,
  ) {
    const serverId = target.serverId!;
    for (const viewerId of viewers) {
      if (viewerId === reporterId) continue;
      const scope = await this.scope(viewerId, serverId);
      if ((await this.repo.openCount(scope, target.id)) > 0) continue;
      await this.notifications
        .create(viewerId, 'reports_pending', { server_id: serverId.toString() })
        .catch((err: unknown) =>
          this.logger.error(`reports_pending ${viewerId}`, err),
        );
    }
  }

  // What viewerId may see in the server's Báo cáo tab, worked out now (AC6).
  private async scope(
    viewerId: bigint,
    serverId: bigint,
  ): Promise<ReportScope> {
    const profiles = await this.permissions.can(
      viewerId,
      { serverId },
      Permission.MANAGE_MESSAGES,
    );
    const channelIds: bigint[] = [];
    for (const channelId of await this.repo.textChannelIds(serverId))
      if (await this.permissions.can(viewerId, { channelId }, MODERATOR))
        channelIds.push(channelId);
    return { serverId, viewerId, profiles, channelIds };
  }

  private async member(viewerId: bigint, serverId: bigint) {
    if (!(await this.servers.isMember(serverId, viewerId)))
      throw notFound('Unknown server');
    return this.scope(viewerId, serverId);
  }

  // CR-28 #43a: no MANAGE_MESSAGES → an empty list and open_count 0, never 40302.
  async list(
    viewerId: bigint,
    serverId: bigint,
    query: ReportListQuery,
  ): Promise<ReportListResponse> {
    const scope = await this.member(viewerId, serverId);
    const after = parseCursor(query.after);
    const rows = await this.repo.page(scope, query, after);
    const page = rows.slice(0, query.limit);
    const [targets, openCount] = await Promise.all([
      this.summaries(page),
      this.repo.openCount(scope),
    ]);
    const last = page[page.length - 1];
    return {
      targets,
      open_count: openCount,
      next_cursor:
        rows.length > query.limit && last
          ? cursorOf(last, query.status === 'open')
          : null,
    };
  }

  async one(
    viewerId: bigint,
    serverId: bigint,
    targetId: bigint,
  ): Promise<ReportTargetDetail> {
    const scope = await this.member(viewerId, serverId);
    const target = await this.repo.visibleTarget(scope, targetId);
    if (!target) throw notFound('Unknown report');
    return this.detail(viewerId, target);
  }

  // CR-28 #43e: an image of the evidence, also once its message is deleted.
  async fileUrl(
    viewerId: bigint,
    serverId: bigint,
    targetId: bigint,
    attachmentId: bigint,
    variant: AttachmentVariant,
  ): Promise<string> {
    const scope = await this.member(viewerId, serverId);
    if (!(await this.repo.visibleTarget(scope, targetId)))
      throw notFound('Unknown report');
    const image = await this.repo.heldImage(targetId, attachmentId);
    const key =
      variant === 'original' ? image?.storageKey : image?.thumbnailKey;
    if (!key) throw notFound('Unknown attachment');
    return this.storage.presignGet(key, READ_URL_SECONDS);
  }

  // REQ-ROLE-05 from the Báo cáo screen: the person action goes through ModerationService
  // (permission, hierarchy, audit, moderation item), the delete through MessageActionsService;
  // then one decision closes every pending report of the target (AC7).
  async act(
    viewerId: bigint,
    serverId: bigint,
    targetId: bigint,
    body: ReportActionBody,
  ): Promise<ReportTargetDetail> {
    const scope = await this.member(viewerId, serverId);
    const target = await this.repo.visibleTarget(scope, targetId);
    if (!target) throw notFound('Unknown report');
    if (target.status !== 'open') throw handled();
    const key = actingKey(target.id);
    if (!(await this.store.setIfAbsent(key, String(viewerId), ACTING_SECONDS)))
      throw handled();
    try {
      const actions = await this.carryOut(viewerId, target, body);
      const closed = await this.close(target.id, {
        status: body.action === 'dismiss' ? 'dismissed' : 'actioned',
        handledBy: viewerId,
        via: 'reports',
        actions,
      });
      if (!closed) throw handled();
      return await this.detail(viewerId, closed);
    } finally {
      await this.store.delete(key);
    }
  }

  private async carryOut(
    viewerId: bigint,
    target: ReportTargetRow,
    body: ReportActionBody,
  ): Promise<ReportOutcome[]> {
    if (body.action === 'dismiss') return [{ type: 'dismiss' }];
    const message = target.targetType === 'message';
    if (body.action === 'delete_message') {
      if (!message)
        throw invalid('action', 'NOT_A_MESSAGE', 'Only a message is deleted');
      // CR-28 #45b: already deleted by its author → 40401.
      await this.messageActions.delete(
        viewerId,
        target.channelId!,
        target.targetId,
      );
      return [{ type: 'delete_message' }];
    }
    if (!target.subjectId)
      throw invalid('action', 'NO_PERSON', 'Nobody to act on');
    if (body.delete_message && !message)
      throw invalid(
        'delete_message',
        'NOT_A_MESSAGE',
        'Only a message is deleted',
      );
    const existed = message && (await this.repo.messageExists(target.targetId));
    const person = await this.actOnPerson(viewerId, target, body);
    if (body.delete_message && existed)
      await this.messageActions
        .delete(viewerId, target.channelId!, target.targetId)
        .catch((err: unknown) => {
          // Gone meanwhile (the ban's own delete): the outcome below says so.
          if (!(err instanceof AppError && err.code === ErrorCode.NotFound))
            throw err;
        });
    // CR-28 #45a: a ban's "Xóa tin nhắn gần đây" that took the message counts as deleting it.
    const deleted =
      existed && !(await this.repo.messageExists(target.targetId));
    return deleted ? [{ type: 'delete_message' }, person] : [person];
  }

  private async actOnPerson(
    viewerId: bigint,
    target: ReportTargetRow,
    body: Exclude<ReportActionBody, { action: 'dismiss' | 'delete_message' }>,
  ): Promise<ReportOutcome> {
    const serverId = target.serverId!;
    const subjectId = target.subjectId!;
    const reason = body.reason ?? null;
    if (body.action === 'timeout') {
      const level = TIMEOUT_LEVELS.find((l) => l.key === body.level)!;
      const until = new Date(this.clock.now().getTime() + level.ms);
      await this.moderation.timeout(viewerId, serverId, subjectId, {
        timeout_until: until.toISOString(),
        reason,
      });
      return {
        type: 'timeout',
        level: level.key,
        timeout_until: until.toISOString(),
      };
    }
    if (body.action === 'kick') {
      await this.moderation.kick(viewerId, serverId, subjectId, reason);
      return { type: 'kick' };
    }
    await this.moderation.ban(viewerId, serverId, subjectId, {
      reason,
      delete_message_days: body.delete_message_days,
    });
    return { type: 'ban', delete_message_days: body.delete_message_days };
  }

  // Closes an open target and tells each reporter (REQ-NOTIF-05 report_reviewed); undefined when
  // it was closed already. P4-A4.2 (#176) calls this with via = 'admin'.
  async close(
    targetId: bigint,
    decision: ReportDecision,
  ): Promise<ReportTargetRow | undefined> {
    const closed = await this.repo.close(targetId, {
      status: decision.status,
      handledBy: decision.handledBy,
      handledAt: this.clock.now(),
      handledVia: decision.via,
      actions: decision.actions,
    });
    if (closed)
      await this.reviewed(closed).catch((err: unknown) =>
        this.logger.error(`report_reviewed ${targetId}`, err),
      );
    return closed;
  }

  // A report in a server whose reporter left it: no item; a purged account: none (CR-28 #45d).
  private async reviewed(target: ReportTargetRow) {
    const rows = await this.repo.reportsOf([target.id]);
    const reporterIds = rows.flatMap((r) =>
      r.reporterId ? [r.reporterId] : [],
    );
    const people = await this.repo.people(reporterIds);
    const live = new Set(
      people.filter((p) => p.accountStatus !== 'deleted').map((p) => p.id),
    );
    const stayed = target.serverId
      ? await this.repo.memberIdsAmong(target.serverId, reporterIds)
      : undefined;
    const data = {
      target_type: target.targetType as 'message' | 'user' | 'server',
      subject_id: target.subjectId?.toString() ?? null,
      server_id:
        (target.targetType === 'server'
          ? target.targetId
          : target.serverId
        )?.toString() ?? null,
      channel_id: target.channelId?.toString() ?? null,
    };
    for (const id of reporterIds)
      if (live.has(id) && (!stayed || stayed.has(id)))
        await this.notifications.create(id, 'report_reviewed', data);
  }

  // CR-18 #6: a moderator deleted reported messages in the channel or by a ban.
  async closeDeleted(actorId: bigint, messageIds: bigint[]) {
    for (const target of await this.repo.openOfMessages(messageIds)) {
      if (await this.store.get(actingKey(target.id))) continue;
      await this.close(target.id, {
        status: 'actioned',
        handledBy: actorId,
        via: 'channel',
        actions: [{ type: 'delete_message' }],
      });
    }
  }

  private async summaries(
    targets: ReportTargetRow[],
  ): Promise<ReportTargetSummary[]> {
    const ids = targets.map((t) => t.id);
    const rows = await this.repo.reportsOf(ids);
    const personIds = new Set<bigint>();
    for (const t of targets) {
      if (t.subjectId) personIds.add(t.subjectId);
      if (t.handledBy && t.handledVia !== 'admin') personIds.add(t.handledBy);
    }
    const [people, names] = await Promise.all([
      this.repo.people([...personIds]),
      this.repo.channelNames(
        targets.flatMap((t) => (t.channelId ? [t.channelId] : [])),
      ),
    ]);
    const byId = new Map(people.map((p) => [p.id, this.person(p)]));
    return targets.map((t) => {
      const mine = rows.filter((r) => r.reportTargetId === t.id);
      const first = mine[0]!.evidence;
      const channelName =
        (t.channelId ? names.get(t.channelId) : undefined) ??
        (first.kind === 'message' ? first.channel.name : null);
      return {
        id: t.id.toString(),
        target_type: t.targetType as ReportTargetSummary['target_type'],
        status: t.status === 'open' ? 'open' : 'handled',
        subject: t.subjectId ? (byId.get(t.subjectId) ?? null) : null,
        channel: t.channelId
          ? { id: t.channelId.toString(), name: channelName }
          : null,
        message_id: t.targetType === 'message' ? t.targetId.toString() : null,
        excerpt: excerptOf(first),
        report_count: mine.length,
        reasons: reasonsOf(mine),
        first_reported_at: t.firstReportedAt.toISOString(),
        result: this.result(t, byId),
      };
    });
  }

  private result(
    t: ReportTargetRow,
    people: Map<bigint, ReportPerson>,
  ): ReportResult | null {
    if (t.status === 'open' || !t.handledAt || !t.handledVia) return null;
    // v1.10: an admin shows as "Đội ngũ NezFocus", never by name.
    const by: ReportResult['handled_by'] =
      t.handledVia === 'admin'
        ? { kind: 'admin' }
        : {
            kind: 'member',
            user: people.get(t.handledBy!) ?? {
              id: t.handledBy!.toString(),
              username: null,
              display_name: null,
              avatar: null,
            },
          };
    return {
      handled_by: by,
      handled_via: t.handledVia as ReportHandledVia,
      handled_at: t.handledAt.toISOString(),
      actions: t.actions ?? [],
    };
  }

  private async detail(
    viewerId: bigint,
    target: ReportTargetRow,
  ): Promise<ReportTargetDetail> {
    const [summary] = await this.summaries([target]);
    const rows: ReportRow[] = await this.repo.reportsOf([target.id]);
    const first = rows[0]!.evidence;
    const serverId = target.serverId!;
    const open = target.status === 'open';
    const messageExists =
      target.targetType === 'message'
        ? await this.repo.messageExists(target.targetId)
        : null;
    let profileChanged: boolean | null = null;
    if (target.targetType === 'user') {
      const [p] = await this.repo.people([target.targetId]);
      profileChanged =
        !!p?.profileUpdatedAt &&
        p.profileUpdatedAt.getTime() > Date.parse(first.taken_at);
    }
    const subjectId = target.subjectId;
    const member = subjectId
      ? await this.repo.member(serverId, subjectId)
      : undefined;
    const now = this.clock.now();
    const hierarchy =
      subjectId && member
        ? await this.roles.hierarchy(serverId, viewerId, subjectId)
        : null;
    const actions: ReportTargetDetail['available_actions'] = [];
    if (open) {
      actions.push('dismiss');
      if (messageExists) actions.push('delete_message');
      if (hierarchy) {
        const can = (bit: bigint) =>
          this.permissions.can(viewerId, { serverId }, bit);
        if (hierarchy.canTimeOut && (await can(Permission.MODERATE_MEMBERS)))
          actions.push('timeout');
        if (hierarchy.canAct && (await can(Permission.KICK_MEMBERS)))
          actions.push('kick');
        if (hierarchy.canAct && (await can(Permission.BAN_MEMBERS)))
          actions.push('ban');
      }
    }
    return {
      ...summary!,
      evidence: toEvidence(first, serverId.toString(), target.id.toString()),
      reports: rows.map((r) => ({
        reason: r.reason as ReportTargetDetail['reports'][number]['reason'],
        description: r.description,
        created_at: r.createdAt.toISOString(),
      })),
      message_exists: messageExists,
      profile_changed: profileChanged,
      subject_member: subjectId
        ? {
            in_server: !!member,
            timeout_until:
              member?.timeoutUntil && member.timeoutUntil > now
                ? member.timeoutUntil.toISOString()
                : null,
          }
        : null,
      outranked: !!hierarchy && !hierarchy.canAct,
      available_actions: actions,
    };
  }

  private person(p: {
    id: bigint;
    username: string | null;
    displayName: string | null;
    avatarKey: string | null;
  }): ReportPerson {
    return {
      id: p.id.toString(),
      username: p.username,
      display_name: p.displayName,
      avatar: avatarUrls(p.avatarKey),
    };
  }
}

// "{at}|{id}" of the last row; an unreadable cursor starts at the top (like the ban list).
const cursorOf = (t: ReportTargetRow, open: boolean) =>
  `${(open ? t.firstReportedAt : t.handledAt!).toISOString()}|${t.id}`;
const parseCursor = (cursor: string | undefined) => {
  const [at, id] = cursor?.split('|') ?? [];
  const ms = at ? Date.parse(at) : NaN;
  if (!id || !/^\d{1,20}$/.test(id) || Number.isNaN(ms)) return null;
  return { at: new Date(ms), id: BigInt(id) };
};

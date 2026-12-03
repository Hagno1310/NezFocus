import { Injectable, Logger } from '@nestjs/common';
import {
  ErrorCode,
  Permission,
  type CreateReportRequest,
  type ReportActionRequest,
  REPORT_CONTEXT_MESSAGES,
  REPORTS_PER_DAY,
  reportFilePath,
  TIMEOUT_LEVELS,
  type AttachmentVariant,
  type ReportHandledVia,
  type ReportListQuery,
  type ReportListResponse,
  type ReportOutcome,
  type ReportPerson,
  type ReportResult,
  type ReportReviewedData,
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
import {
  PermissionService,
  type PermissionScope,
} from '../permissions/permission.service.js';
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
import type { ReportTargetRow, StoredEvidence } from './reports.schema.js';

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
  viewers: bigint[]; // reports_pending goes to them when the target is new
};

type Subject = Pick<
  NewReportTarget,
  'targetType' | 'targetId' | 'channelId' | 'subjectId'
>;

// The server whose Báo cáo tab may show the target, and what a viewer needs there.
type Audience = {
  serverId: bigint;
  scope: PermissionScope;
  permission: bigint;
};

// Its holder alone decides the target, so the screen's own delete is not "đã xóa tin trong kênh".
const actingKey = (targetId: bigint) => `report-acting:${targetId}`;

// REQ-SAFE-01; REQ-NOTIF-05 reports_pending and report_reviewed.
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
    private readonly notifications: NotificationService,
    private readonly storage: ObjectStorage,
    private readonly store: KeyValueStore,
    private readonly ids: SnowflakeGenerator,
    private readonly clock: Clock,
  ) {}

  // AC10 before AC2: a re-report of a pending target is not counted. AC11: a timeout keeps VIEW_CHANNEL.
  async create(reporterId: bigint, body: CreateReport): Promise<void> {
    const routed = await this.route(reporterId, body);
    const { targetType, targetId, serverId } = routed.target;
    const open = await this.repo.openTarget(targetType, targetId);
    if (open && (await this.repo.hasReport(open.id, reporterId))) return;

    const now = this.clock.now();
    const day = localDayOf(
      now,
      (await this.repo.timezoneOf(reporterId)) ?? DEFAULT_TIMEZONE,
    );
    const added = await this.repo.add(
      { ...routed.target, id: this.ids.next(), firstReportedAt: now },
      {
        id: this.ids.next(),
        reporterId,
        targetType,
        targetId,
        serverId: serverId ?? null,
        reason: body.reason,
        description: body.description ?? null,
        evidence: routed.evidence,
        attachmentIds: routed.held,
        createdAt: now,
      },
      { since: day.start, max: REPORTS_PER_DAY },
    );
    if (!added) throw rateLimited((day.end.getTime() - now.getTime()) / 1000);
    const { target, created } = added;
    if (created && target.serverId && !target.adminOnly)
      await this.announce(target, routed.viewers, reporterId);
  }

  // SAFE-01 "Luồng chuyển report", AC4.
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
    const n = REPORT_CONTEXT_MESSAGES;
    const [found] = await this.messages.history(reporterId, channelId, {
      around: body.message_id,
      limit: 1,
    });
    if (found?.id !== body.message_id) throw notFound('Unknown message');
    // CR-28 #44b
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
    // SRS 8.2: a DM channel has no server, so its report goes to the admin queue only.
    return this.routeIn(
      {
        targetType: 'message',
        targetId: BigInt(body.message_id),
        channelId,
        subjectId: BigInt(found.author.id),
      },
      { evidence, held: heldAttachments(evidence) },
      channel.serverId
        ? {
            serverId: channel.serverId,
            scope: { channelId },
            permission: MODERATOR,
          }
        : null,
    );
  }

  // Outside a server (DM, Bạn bè, inbox) a profile goes to the admin queue only.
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
    // Else anyone could be pushed into a server's tab; leaving later keeps it there (CR-28 #44c).
    if (serverId && !(await this.servers.isMember(serverId, subjectId)))
      throw notFound('Unknown user');
    const evidence: StoredEvidence = {
      kind: 'user',
      taken_at: this.clock.now().toISOString(),
      user: { ...this.person(person), bio: person.bio },
    };
    return this.routeIn(
      { targetType: 'user', targetId: subjectId, channelId: null, subjectId },
      { evidence, held: heldAttachments(evidence, [person.avatarKey]) },
      serverId
        ? {
            serverId,
            scope: { serverId },
            permission: Permission.MANAGE_MESSAGES,
          }
        : null,
    );
  }

  // AC4 (CR-28 #44a): about a moderator or the Owner, or seen by nobody → admin queue only.
  private async routeIn(
    subject: Subject,
    kept: Pick<Routed, 'evidence' | 'held'>,
    audience: Audience | null,
  ): Promise<Routed> {
    if (!audience)
      return {
        target: { ...subject, serverId: null, adminOnly: false },
        ...kept,
        viewers: [],
      };
    const { serverId } = audience;
    const viewers =
      subject.subjectId && (await this.moderates(subject.subjectId, serverId))
        ? []
        : await this.eligible(audience, subject.subjectId);
    return {
      target: { ...subject, serverId, adminOnly: !viewers.length },
      ...kept,
      viewers,
    };
  }

  // CR-07 #10: admin queue only.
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

  // CR-28 #44a "theo vai trò": the server's roles decide, not a channel's overwrites or a timeout.
  private async moderates(userId: bigint, serverId: bigint) {
    const bits = await this.permissions.byRole(userId, { serverId });
    return (bits & Permission.MANAGE_MESSAGES) === Permission.MANAGE_MESSAGES;
  }

  // 8.5.2 at read time: who would see the target now.
  private async eligible(
    { serverId, scope, permission }: Audience,
    subjectId: bigint | null | undefined,
  ) {
    const others = (await this.servers.memberIds(serverId)).filter(
      (id) => id !== subjectId,
    );
    return [...(await this.permissions.whoCan(others, scope, permission))];
  }

  // REQ-NOTIF-05: only when a viewer's queue goes from empty to not; never the reporter (CR-28 #44d).
  private async announce(
    target: ReportTargetRow,
    viewers: bigint[],
    reporterId: bigint,
  ) {
    const serverId = target.serverId!;
    const others = viewers.filter((id) => id !== reporterId);
    for (const scope of await this.scopes(serverId, others)) {
      if ((await this.repo.openCount(scope, target.id)) > 0) continue;
      await this.notifications
        .create(scope.viewerId, 'reports_pending', {
          server_id: serverId.toString(),
        })
        .catch((err: unknown) =>
          this.logger.error(`reports_pending ${scope.viewerId}`, err),
        );
    }
  }

  // AC6: worked out at read time, never stored.
  private async scopes(
    serverId: bigint,
    viewerIds: bigint[],
  ): Promise<ReportScope[]> {
    const channelIds = await this.repo.messageChannelIds(serverId);
    const [profiles, ...moderated] = await Promise.all([
      this.permissions.whoCan(
        viewerIds,
        { serverId },
        Permission.MANAGE_MESSAGES,
      ),
      ...channelIds.map((channelId) =>
        this.permissions.whoCan(viewerIds, { channelId }, MODERATOR),
      ),
    ]);
    return viewerIds.map((viewerId) => ({
      serverId,
      viewerId,
      profiles: profiles.has(viewerId),
      channelIds: channelIds.filter((_, i) => moderated[i]!.has(viewerId)),
    }));
  }

  private async scopeOf(viewerId: bigint, serverId: bigint) {
    if (!(await this.servers.isMember(serverId, viewerId)))
      throw notFound('Unknown server');
    const [scope] = await this.scopes(serverId, [viewerId]);
    return scope!;
  }

  // CR-28 #43a: no MANAGE_MESSAGES → an empty list and open_count 0, never 40302.
  async list(
    viewerId: bigint,
    serverId: bigint,
    query: ReportListQuery,
  ): Promise<ReportListResponse> {
    const scope = await this.scopeOf(viewerId, serverId);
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

  async detail(
    viewerId: bigint,
    serverId: bigint,
    targetId: bigint,
  ): Promise<ReportTargetDetail> {
    const scope = await this.scopeOf(viewerId, serverId);
    const target = await this.repo.visibleTarget(scope, targetId);
    if (!target) throw notFound('Unknown report');
    return this.toDetail(viewerId, target);
  }

  // CR-28 #43e: also once its message is deleted.
  async fileUrl(
    viewerId: bigint,
    serverId: bigint,
    targetId: bigint,
    attachmentId: bigint,
    variant: AttachmentVariant,
  ): Promise<string> {
    const scope = await this.scopeOf(viewerId, serverId);
    if (!(await this.repo.visibleTarget(scope, targetId)))
      throw notFound('Unknown report');
    const image = await this.repo.heldImage(targetId, attachmentId);
    const key =
      variant === 'original' ? image?.storageKey : image?.thumbnailKey;
    if (!key) throw notFound('Unknown attachment');
    return this.storage.presignGet(key, READ_URL_SECONDS);
  }

  // REQ-ROLE-05 rules come from ModerationService / MessageActionsService; one decision closes every report (AC7).
  async act(
    viewerId: bigint,
    serverId: bigint,
    targetId: bigint,
    body: ReportActionBody,
  ): Promise<ReportTargetDetail> {
    const scope = await this.scopeOf(viewerId, serverId);
    if (!(await this.repo.visibleTarget(scope, targetId)))
      throw notFound('Unknown report');
    const closed = await this.whileActing(targetId, viewerId, async () => {
      // Read under the lock: a target closed meanwhile must get no timeout, kick, ban or delete.
      const target = await this.repo.visibleTarget(scope, targetId);
      if (target?.status !== 'open') return undefined;
      const actions = await this.carryOut(viewerId, target, body);
      return this.closeHeld(target.id, {
        status: body.action === 'dismiss' ? 'dismissed' : 'actioned',
        handledBy: viewerId,
        via: 'reports',
        actions,
      });
    });
    if (!closed) throw handled();
    return this.toDetail(viewerId, closed);
  }

  // undefined when another decision on the target is under way.
  private async whileActing<T>(
    targetId: bigint,
    holderId: bigint,
    work: () => Promise<T | undefined>,
  ): Promise<T | undefined> {
    const key = actingKey(targetId);
    if (!(await this.store.setIfAbsent(key, String(holderId), ACTING_SECONDS)))
      return undefined;
    try {
      return await work();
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

  // REQ-ADMIN-03: an admin's decision under the moderators' lock (CR-28 #47d). undefined when the
  // case is closed already or being handled now (40901); `work` throwing leaves it open.
  decide(
    targetId: bigint,
    holderId: bigint,
    work: (target: ReportTargetRow) => Promise<ReportDecision>,
  ): Promise<ReportTargetRow | undefined> {
    return this.whileActing(targetId, holderId, async () => {
      const target = await this.repo.target(targetId);
      if (target?.status !== 'open') return undefined;
      return this.closeHeld(targetId, await work(target));
    });
  }

  // REQ-ADMIN-05 AC3: "Server đã bị gỡ" for every other open case of the server.
  async closeRemovedServer(serverId: bigint, adminId: bigint) {
    let closed = 0;
    for (const target of await this.repo.openAboutServer(serverId)) {
      const done = await this.close(target.id, {
        status: 'actioned',
        handledBy: adminId,
        via: 'admin',
        actions: [{ type: 'server_removed' }],
      });
      if (done) closed++;
      // ponytail: a moderator acting on it this minute keeps it; their own decision closes it.
      else this.logger.warn(`case ${target.caseNo} busy while removing`);
    }
    return closed;
  }

  // Undefined when closed already or being handled now.
  close(
    targetId: bigint,
    decision: ReportDecision,
  ): Promise<ReportTargetRow | undefined> {
    return this.whileActing(targetId, decision.handledBy, () =>
      this.closeHeld(targetId, decision),
    );
  }

  private async closeHeld(targetId: bigint, decision: ReportDecision) {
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

  // CR-28 #45d: none for a reporter who left the server or whose account is purged.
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
    const data: ReportReviewedData = {
      target_type: target.targetType,
      subject_id: target.subjectId?.toString() ?? null,
      server_id:
        (target.targetType === 'server'
          ? target.targetId
          : target.serverId
        )?.toString() ?? null,
      channel_id: target.channelId?.toString() ?? null,
    };
    for (const id of reporterIds) {
      if (!live.has(id) || (stayed && !stayed.has(id))) continue;
      await this.notifications
        .create(id, 'report_reviewed', data)
        .catch((err: unknown) =>
          this.logger.error(`report_reviewed ${target.id} → ${id}`, err),
        );
    }
  }

  // CR-18 #6: a moderator deleted reported messages in the channel or by a ban.
  async closeDeleted(actorId: bigint, messageIds: bigint[]) {
    for (const target of await this.repo.openOfMessages(messageIds))
      await this.close(target.id, {
        status: 'actioned',
        handledBy: actorId,
        via: 'channel',
        actions: [{ type: 'delete_message' }],
      });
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
        target_type: t.targetType,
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
      handled_via: t.handledVia,
      handled_at: t.handledAt.toISOString(),
      actions: t.actions ?? [],
    };
  }

  private async toDetail(
    viewerId: bigint,
    target: ReportTargetRow,
  ): Promise<ReportTargetDetail> {
    const [summary] = await this.summaries([target]);
    const rows = await this.repo.reportsOf([target.id]);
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
    const membership = subjectId
      ? await this.repo.membership(serverId, subjectId)
      : undefined;
    const now = this.clock.now();
    const hierarchy =
      subjectId && membership
        ? await this.permissions.hierarchy(serverId, viewerId, subjectId)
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
      evidence: toEvidence(first, (attachmentId, variant) =>
        reportFilePath(
          serverId.toString(),
          target.id.toString(),
          attachmentId,
          variant,
        ),
      ),
      reports: rows.map((r) => ({
        reason: r.reason,
        description: r.description,
        created_at: r.createdAt.toISOString(),
      })),
      message_exists: messageExists,
      profile_changed: profileChanged,
      subject_member: subjectId
        ? {
            in_server: !!membership,
            timeout_until:
              membership?.timeoutUntil && membership.timeoutUntil > now
                ? membership.timeoutUntil.toISOString()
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

import { Inject, Injectable } from '@nestjs/common';
import type { ReportListQuery, ReportTargetType } from '@nezfocus/shared';
import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  gte,
  inArray,
  isNotNull,
  isNull,
  lt,
  ne,
  or,
  sql,
  type SQL,
} from 'drizzle-orm';
import { DB, type Db } from '../../db/db.module.js';
import { attachments } from '../attachments/attachments.schema.js';
import { messages } from '../messaging/messages.schema.js';
import {
  ChannelTypeCode,
  channels,
  serverMembers,
} from '../servers/servers.schema.js';
import { shownUser } from '../users/shown-user.js';
import { userSettings, users } from '../users/users.schema.js';
import {
  reportTargets,
  reports,
  type ReportRow,
  type ReportTargetRow,
} from './reports.schema.js';

export type NewReportTarget = typeof reportTargets.$inferInsert;
export type NewReport = Omit<typeof reports.$inferInsert, 'reportTargetId'>;

// What a viewer of a server's Báo cáo tab may see (REQ-SAFE-01, 8.5.2 at read time).
export type ReportScope = {
  serverId: bigint;
  viewerId: bigint;
  profiles: boolean; // MANAGE_MESSAGES in the server
  channelIds: bigint[]; // channels with chat where they have VIEW_CHANNEL and MANAGE_MESSAGES
};

export type Decision = Pick<
  ReportTargetRow,
  'status' | 'handledBy' | 'handledAt' | 'handledVia' | 'actions'
>;

const OPEN = 'open';
// #160: a voice channel has its chat too; a category has none.
const MESSAGE_CHANNEL_TYPES = [ChannelTypeCode.text, ChannelTypeCode.voice];

@Injectable()
export class ReportsRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  async timezoneOf(userId: bigint): Promise<string | undefined> {
    const [row] = await this.db
      .select({ timezone: userSettings.timezone })
      .from(userSettings)
      .where(eq(userSettings.userId, userId));
    return row?.timezone;
  }

  async openTarget(
    targetType: ReportTargetType,
    targetId: bigint,
  ): Promise<ReportTargetRow | undefined> {
    const [row] = await this.db
      .select()
      .from(reportTargets)
      .where(
        and(
          eq(reportTargets.targetType, targetType),
          eq(reportTargets.targetId, targetId),
          eq(reportTargets.status, OPEN),
        ),
      );
    return row;
  }

  async hasReport(targetId: bigint, reporterId: bigint) {
    const [row] = await this.db
      .select({ id: reports.id })
      .from(reports)
      .where(
        and(
          eq(reports.reportTargetId, targetId),
          eq(reports.reporterId, reporterId),
        ),
      );
    return !!row;
  }

  // AC2: count and insert under the reporter's lock; DO UPDATE returns and locks the open target.
  async add(
    target: NewReportTarget,
    report: NewReport & { id: bigint; reporterId: bigint },
    limit: { since: Date; max: number },
  ): Promise<{ target: ReportTargetRow; created: boolean } | undefined> {
    return this.db.transaction(async (tx) => {
      await tx.execute(
        sql`select pg_advisory_xact_lock(hashtextextended(${`report:${report.reporterId}`}, 0))`,
      );
      const [sent] = await tx
        .select({ n: count() })
        .from(reports)
        .where(
          and(
            eq(reports.reporterId, report.reporterId),
            gte(reports.createdAt, limit.since),
          ),
        );
      if ((sent?.n ?? 0) >= limit.max) return undefined;
      const [open] = await tx
        .insert(reportTargets)
        .values(target)
        .onConflictDoUpdate({
          target: [reportTargets.targetType, reportTargets.targetId],
          targetWhere: sql`status = 'open'`,
          set: { targetType: sql`excluded.target_type` },
        })
        .returning();
      await tx
        .insert(reports)
        .values({ ...report, reportTargetId: open!.id })
        .onConflictDoNothing({
          target: [reports.reportTargetId, reports.reporterId],
        });
      return { target: open!, created: open!.id === target.id };
    });
  }

  async messageChannelIds(serverId: bigint): Promise<bigint[]> {
    const rows = await this.db
      .select({ id: channels.id })
      .from(channels)
      .where(
        and(
          eq(channels.serverId, serverId),
          inArray(channels.type, MESSAGE_CHANNEL_TYPES),
          isNull(channels.deletedAt),
        ),
      );
    return rows.map((r) => r.id);
  }

  private visible(scope: ReportScope): SQL {
    const kinds: SQL[] = [];
    if (scope.profiles) kinds.push(eq(reportTargets.targetType, 'user'));
    if (scope.channelIds.length)
      kinds.push(
        and(
          eq(reportTargets.targetType, 'message'),
          inArray(reportTargets.channelId, scope.channelIds),
        )!,
      );
    return and(
      eq(reportTargets.serverId, scope.serverId),
      eq(reportTargets.adminOnly, false),
      // CR-28 #44a: nobody sees a target about themselves.
      or(
        isNull(reportTargets.subjectId),
        ne(reportTargets.subjectId, scope.viewerId),
      ),
      kinds.length ? or(...kinds) : sql`false`,
    )!;
  }

  async visibleTarget(
    scope: ReportScope,
    id: bigint,
  ): Promise<ReportTargetRow | undefined> {
    const [row] = await this.db
      .select()
      .from(reportTargets)
      .where(and(eq(reportTargets.id, id), this.visible(scope)));
    return row;
  }

  async openCount(scope: ReportScope, exceptId?: bigint) {
    const [row] = await this.db
      .select({ n: count() })
      .from(reportTargets)
      .where(
        and(
          this.visible(scope),
          eq(reportTargets.status, OPEN),
          exceptId === undefined ? undefined : ne(reportTargets.id, exceptId),
        ),
      );
    return row?.n ?? 0;
  }

  // "Đang chờ": first report, oldest first; "Đã xử lý": last handled first. Ties by id.
  page(
    scope: ReportScope,
    query: ReportListQuery,
    after: { at: Date; id: bigint } | null,
  ): Promise<ReportTargetRow[]> {
    const open = query.status === 'open';
    const at = open ? reportTargets.firstReportedAt : reportTargets.handledAt;
    const cursor = after
      ? open
        ? or(
            gt(at, after.at),
            and(eq(at, after.at), gt(reportTargets.id, after.id)),
          )
        : or(
            lt(at, after.at),
            and(eq(at, after.at), lt(reportTargets.id, after.id)),
          )
      : undefined;
    return this.db
      .select()
      .from(reportTargets)
      .where(
        and(
          this.visible(scope),
          open
            ? eq(reportTargets.status, OPEN)
            : ne(reportTargets.status, OPEN),
          query.message_id
            ? and(
                eq(reportTargets.targetType, 'message'),
                eq(reportTargets.targetId, BigInt(query.message_id)),
              )
            : undefined,
          cursor,
        ),
      )
      .orderBy(
        open ? asc(at) : desc(at),
        open ? asc(reportTargets.id) : desc(reportTargets.id),
      )
      .limit(query.limit + 1);
  }

  reportsOf(targetIds: bigint[]): Promise<ReportRow[]> {
    if (!targetIds.length) return Promise.resolve([]);
    return this.db
      .select()
      .from(reports)
      .where(inArray(reports.reportTargetId, targetIds))
      .orderBy(asc(reports.createdAt), asc(reports.id));
  }

  // Only an open target closes: whoever acts first wins, the later one gets 40901.
  async close(
    id: bigint,
    decision: Decision,
  ): Promise<ReportTargetRow | undefined> {
    const [row] = await this.db
      .update(reportTargets)
      .set(decision)
      .where(and(eq(reportTargets.id, id), eq(reportTargets.status, OPEN)))
      .returning();
    return row;
  }

  async target(id: bigint): Promise<ReportTargetRow | undefined> {
    const [row] = await this.db
      .select()
      .from(reportTargets)
      .where(eq(reportTargets.id, id));
    return row;
  }

  // REQ-ADMIN-05: the open cases about a server or a message in it (not a profile reported there).
  openAboutServer(serverId: bigint): Promise<ReportTargetRow[]> {
    return this.db
      .select()
      .from(reportTargets)
      .where(
        and(
          eq(reportTargets.status, OPEN),
          or(
            and(
              eq(reportTargets.targetType, 'server'),
              eq(reportTargets.targetId, serverId),
            ),
            and(
              eq(reportTargets.targetType, 'message'),
              eq(reportTargets.serverId, serverId),
            ),
          ),
        ),
      );
  }

  // CR-18 #6, CR-28 #44e: targets a moderator's delete closes; admin-only ones stay.
  openOfMessages(messageIds: bigint[]): Promise<ReportTargetRow[]> {
    if (!messageIds.length) return Promise.resolve([]);
    return this.db
      .select()
      .from(reportTargets)
      .where(
        and(
          eq(reportTargets.targetType, 'message'),
          inArray(reportTargets.targetId, messageIds),
          eq(reportTargets.status, OPEN),
          eq(reportTargets.adminOnly, false),
          isNotNull(reportTargets.serverId),
        ),
      );
  }

  async people(ids: bigint[]) {
    if (!ids.length) return [];
    return this.db
      .select({
        id: users.id,
        ...shownUser,
        bio: sql<
          string | null
        >`CASE WHEN ${users.accountStatus} IN ('pending_deletion', 'deleted') THEN NULL ELSE ${users.bio} END`,
        profileUpdatedAt: users.profileUpdatedAt,
        accountStatus: users.accountStatus,
      })
      .from(users)
      .where(inArray(users.id, ids));
  }

  async channelNames(ids: bigint[]) {
    if (!ids.length) return new Map<bigint, string | null>();
    const rows = await this.db
      .select({ id: channels.id, name: channels.name })
      .from(channels)
      .where(and(inArray(channels.id, ids), isNull(channels.deletedAt)));
    return new Map(rows.map((r) => [r.id, r.name]));
  }

  async messageExists(id: bigint) {
    const [row] = await this.db
      .select({ id: messages.id })
      .from(messages)
      .where(and(eq(messages.id, id), isNull(messages.deletedAt)));
    return !!row;
  }

  async membership(serverId: bigint, userId: bigint) {
    const [row] = await this.db
      .select({ timeoutUntil: serverMembers.timeoutUntil })
      .from(serverMembers)
      .where(
        and(
          eq(serverMembers.serverId, serverId),
          eq(serverMembers.userId, userId),
        ),
      );
    return row;
  }

  async memberIdsAmong(serverId: bigint, userIds: bigint[]) {
    if (!userIds.length) return new Set<bigint>();
    const rows = await this.db
      .select({ userId: serverMembers.userId })
      .from(serverMembers)
      .where(
        and(
          eq(serverMembers.serverId, serverId),
          inArray(serverMembers.userId, userIds),
        ),
      );
    return new Set(rows.map((r) => r.userId));
  }

  // CR-28 #43e: an image this target's evidence shows, whatever became of its message.
  async heldImage(targetId: bigint, attachmentId: bigint) {
    const [row] = await this.db
      .select({
        storageKey: attachments.storageKey,
        thumbnailKey: attachments.thumbnailKey,
      })
      .from(attachments)
      .where(
        and(
          eq(attachments.id, attachmentId),
          eq(attachments.purpose, 'message'),
          sql`exists (select 1 from ${reports} where ${reports.reportTargetId} = ${targetId} and ${String(attachmentId)}::bigint = any(${reports.attachmentIds}))`,
        ),
      );
    return row;
  }
}

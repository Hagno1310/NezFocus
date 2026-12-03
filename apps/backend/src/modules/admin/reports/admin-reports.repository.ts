import { Inject, Injectable } from '@nestjs/common';
import {
  caseNoOf,
  type AdminAuditAction,
  type AdminReportFilter,
} from '@nezfocus/shared';
import {
  and,
  asc,
  count,
  desc,
  eq,
  exists,
  gte,
  inArray,
  isNull,
  lt,
  ne,
  not,
  or,
  sql,
  type SQL,
} from 'drizzle-orm';
import { DB, type Db } from '../../../db/db.module.js';
import { channelRecipients } from '../../channels/dm.schema.js';
import { messages } from '../../messaging/messages.schema.js';
import { reportTargets, reports } from '../../safety/reports.schema.js';
import {
  serverBans,
  serverMembers,
  servers,
} from '../../servers/servers.schema.js';
import { users } from '../../users/users.schema.js';
import { adminAccounts, platformAuditLogs } from '../admin.schema.js';

const OPEN = 'open';
const DAY_MS = 24 * 60 * 60 * 1000;
const CASE_NOS_MAX = 5000;

// REQ-ADMIN-03 "Lịch sử xử lý": what counts in "Bị admin xử lý {n} lần" (CR-29: not unsuspend).
export const COUNTED_ACTIONS = [
  'MESSAGE_DELETE',
  'USER_SUSPEND',
  'PROFILE_RESET',
  'SERVER_REMOVE',
] as const;

// "Chỉ admin": a DM, a server, a profile outside a server, or fixed at report time (CR-28 #44a).
const adminOnly = sql`(${reportTargets.serverId} IS NULL OR ${reportTargets.adminOnly})`;
const moderated = not(adminOnly);
const firstBefore = (at: Date) => lt(reportTargets.firstReportedAt, at);

// The server page's cases (REQ-ADMIN-05, W2 Q6): the server itself and messages in it, not
// profiles reported there. Not a query parameter of GET /admin/reports.
export type AdminReportScopedFilter = AdminReportFilter & { server?: bigint };

export const aboutServer = (serverId: bigint | SQL) =>
  or(
    and(
      eq(reportTargets.targetType, 'server'),
      eq(reportTargets.targetId, serverId),
    ),
    and(
      eq(reportTargets.targetType, 'message'),
      eq(reportTargets.serverId, serverId),
    ),
  );

@Injectable()
export class AdminReportsRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  // Every filter but the scope: the "Còn {n} việc …" line counts within them too.
  private narrowed(f: AdminReportScopedFilter): SQL | undefined {
    const caseNo = caseNoOf(f.q);
    // AC6: a case number finds that case on either tab, whatever else is set.
    if (caseNo !== null) return eq(reportTargets.caseNo, caseNo);
    const q = f.q?.toLowerCase();
    return and(
      f.status === 'open'
        ? eq(reportTargets.status, OPEN)
        : ne(reportTargets.status, OPEN),
      f.type?.length ? inArray(reportTargets.targetType, f.type) : undefined,
      f.reason?.length
        ? exists(
            this.db
              .select({ one: sql`1` })
              .from(reports)
              .where(
                and(
                  eq(reports.reportTargetId, reportTargets.id),
                  inArray(reports.reason, f.reason),
                ),
              ),
          )
        : undefined,
      f.handled_by === 'moderator'
        ? ne(reportTargets.handledVia, 'admin')
        : f.handled_by
          ? and(
              eq(reportTargets.handledVia, 'admin'),
              eq(reportTargets.handledBy, BigInt(f.handled_by.slice(6))),
            )
          : undefined,
      f.subject ? eq(reportTargets.subjectId, BigInt(f.subject)) : undefined,
      f.server === undefined ? undefined : aboutServer(f.server),
      q
        ? inArray(
            reportTargets.subjectId,
            this.db
              .select({ id: users.id })
              .from(users)
              .where(
                sql`position(${q} in lower(${users.username})) > 0 AND ${users.accountStatus} <> 'deleted'`,
              ),
          )
        : undefined,
    );
  }

  private where(f: AdminReportScopedFilter, now: Date): SQL | undefined {
    if (caseNoOf(f.q) !== null) return this.narrowed(f);
    const scope =
      f.scope === 'admin_only'
        ? adminOnly
        : f.scope === 'moderated'
          ? moderated
          : f.scope === 'needs_admin'
            ? or(adminOnly, firstBefore(new Date(now.getTime() - DAY_MS)))
            : undefined;
    return and(this.narrowed(f), scope);
  }

  private order(f: AdminReportFilter) {
    return f.status === 'open'
      ? [asc(reportTargets.firstReportedAt), asc(reportTargets.id)]
      : [desc(reportTargets.handledAt), desc(reportTargets.id)];
  }

  async page(
    f: AdminReportScopedFilter,
    now: Date,
    page: number,
    size: number,
  ) {
    const where = this.where(f, now);
    const [rows, [total]] = await Promise.all([
      this.db
        .select()
        .from(reportTargets)
        .where(where)
        .orderBy(...this.order(f))
        .limit(size)
        .offset((page - 1) * size),
      this.db.select({ n: count() }).from(reportTargets).where(where),
    ]);
    return { rows, total: total?.n ?? 0 };
  }

  // Open moderated cases under 24 hours that the other filters keep.
  async notDue(f: AdminReportFilter, now: Date) {
    const [row] = await this.db
      .select({ n: count() })
      .from(reportTargets)
      .where(
        and(
          this.narrowed({ ...f, status: 'open' }),
          moderated,
          gte(reportTargets.firstReportedAt, new Date(now.getTime() - DAY_MS)),
        ),
      );
    return row?.n ?? 0;
  }

  async caseNos(f: AdminReportFilter, now: Date): Promise<number[]> {
    const rows = await this.db
      .select({ caseNo: reportTargets.caseNo })
      .from(reportTargets)
      .where(this.where(f, now))
      .orderBy(...this.order(f))
      .limit(CASE_NOS_MAX);
    return rows.map((r) => r.caseNo);
  }

  async counts(now: Date) {
    const [row] = await this.db
      .select({
        open: count(),
        needsAdmin:
          sql<number>`count(*) filter (where ${or(adminOnly, firstBefore(new Date(now.getTime() - DAY_MS)))})`.mapWith(
            Number,
          ),
      })
      .from(reportTargets)
      .where(eq(reportTargets.status, OPEN));
    return { open: row?.open ?? 0, needsAdmin: row?.needsAdmin ?? 0 };
  }

  async byCaseNo(caseNo: number) {
    const [row] = await this.db
      .select()
      .from(reportTargets)
      .where(eq(reportTargets.caseNo, caseNo));
    return row;
  }

  // The admin sees the real account, pending deletion included; a purged one has no username.
  people(ids: bigint[]) {
    if (!ids.length) return Promise.resolve([]);
    return this.db
      .select({
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarKey: users.avatarKey,
        bio: users.bio,
        accountStatus: users.accountStatus,
        profileUpdatedAt: users.profileUpdatedAt,
        suspendedAt: users.suspendedAt,
        suspendedUntil: users.suspendedUntil,
        suspensionReason: users.suspensionReason,
      })
      .from(users)
      .where(inArray(users.id, ids));
  }

  servers(ids: bigint[]) {
    if (!ids.length) return Promise.resolve([]);
    return this.db
      .select({
        id: servers.id,
        name: servers.name,
        iconKey: servers.iconKey,
        ownerId: servers.ownerId,
        deletedAt: servers.deletedAt,
        removedAt: servers.removedAt,
        memberCount:
          sql<number>`(select count(*) from ${serverMembers} where ${serverMembers.serverId} = ${servers.id})`.mapWith(
            Number,
          ),
      })
      .from(servers)
      .where(inArray(servers.id, ids));
  }

  // "Giữa phong.vu và an.nguyen".
  async dmRecipients(channelIds: bigint[]) {
    const out = new Map<
      bigint,
      { userId: bigint; username: string | null }[]
    >();
    if (!channelIds.length) return out;
    const rows = await this.db
      .select({
        channelId: channelRecipients.channelId,
        userId: channelRecipients.userId,
        username: users.username,
      })
      .from(channelRecipients)
      .innerJoin(users, eq(users.id, channelRecipients.userId))
      .where(inArray(channelRecipients.channelId, channelIds));
    for (const r of rows)
      out.set(r.channelId, [...(out.get(r.channelId) ?? []), r]);
    return out;
  }

  async message(id: bigint) {
    const [row] = await this.db
      .select({
        content: messages.content,
        editedAt: messages.editedAt,
        deletedAt: messages.deletedAt,
      })
      .from(messages)
      .where(eq(messages.id, id));
    return row;
  }

  async membership(
    serverId: bigint,
    userId: bigint,
  ): Promise<'member' | 'left' | 'banned'> {
    const [[member], [ban]] = await Promise.all([
      this.db
        .select({ one: sql`1` })
        .from(serverMembers)
        .where(
          and(
            eq(serverMembers.serverId, serverId),
            eq(serverMembers.userId, userId),
          ),
        ),
      this.db
        .select({ one: sql`1` })
        .from(serverBans)
        .where(
          and(eq(serverBans.serverId, serverId), eq(serverBans.userId, userId)),
        ),
    ]);
    return member ? 'member' : ban ? 'banned' : 'left';
  }

  ownedServers(userId: bigint) {
    return this.db
      .select({ id: servers.id, name: servers.name })
      .from(servers)
      .where(and(eq(servers.ownerId, userId), isNull(servers.deletedAt)))
      .orderBy(asc(servers.createdAt), asc(servers.id));
  }

  // The admin actions taken against a user: details.user_id names them (CR-29). The user page
  // (W2) lists unsuspends too; "Bị admin xử lý {n} lần" does not.
  history(
    userId: bigint,
    actions: readonly AdminAuditAction[] = COUNTED_ACTIONS,
  ) {
    return this.logs(
      and(
        inArray(platformAuditLogs.actionType, [...actions]),
        sql`${platformAuditLogs.details}->>'user_id' = ${String(userId)}`,
      ),
    );
  }

  // REQ-ADMIN-05: what admins did to the server itself, i.e. its removal.
  serverHistory(serverId: bigint) {
    return this.logs(
      and(
        eq(platformAuditLogs.actionType, 'SERVER_REMOVE'),
        eq(platformAuditLogs.targetType, 'server'),
        eq(platformAuditLogs.targetId, serverId),
      ),
    );
  }

  private logs(where: SQL | undefined) {
    return this.db
      .select({
        log: platformAuditLogs,
        adminName: adminAccounts.displayName,
        caseNo: reportTargets.caseNo,
      })
      .from(platformAuditLogs)
      .leftJoin(adminAccounts, eq(adminAccounts.id, platformAuditLogs.adminId))
      .leftJoin(
        reportTargets,
        eq(reportTargets.id, platformAuditLogs.reportTargetId),
      )
      .where(where)
      .orderBy(desc(platformAuditLogs.createdAt), desc(platformAuditLogs.id));
  }

  // The admin's own line for a case they closed: the receipt's reason, message and note.
  async decisionLog(reportTargetId: bigint) {
    const [row] = await this.db
      .select()
      .from(platformAuditLogs)
      .where(eq(platformAuditLogs.reportTargetId, reportTargetId))
      .orderBy(asc(platformAuditLogs.createdAt), asc(platformAuditLogs.id))
      .limit(1);
    return row;
  }

  async adminNames(ids: bigint[]) {
    if (!ids.length) return new Map<bigint, string>();
    const rows = await this.db
      .select({ id: adminAccounts.id, name: adminAccounts.displayName })
      .from(adminAccounts)
      .where(inArray(adminAccounts.id, ids));
    return new Map(rows.map((r) => [r.id, r.name]));
  }

  admins() {
    return this.db
      .select({
        id: adminAccounts.id,
        name: adminAccounts.displayName,
        disabledAt: adminAccounts.disabledAt,
      })
      .from(adminAccounts)
      .orderBy(asc(adminAccounts.displayName));
  }
}

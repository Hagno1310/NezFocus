import { Inject, Injectable } from '@nestjs/common';
import {
  normalizeTaskSearch,
  type AdminUserListParams,
} from '@nezfocus/shared';
import {
  and,
  asc,
  count,
  desc,
  eq,
  isNotNull,
  isNull,
  ne,
  or,
  sql,
  type SQL,
} from 'drizzle-orm';
import { DB, type Db } from '../../../db/db.module.js';
import { reportTargets } from '../../safety/reports.schema.js';
import { platformAuditLogs } from '../admin.schema.js';
import { serverMembers, servers } from '../../servers/servers.schema.js';
import { users } from '../../users/users.schema.js';

// CR-29: suspended_at without an end is permanent; a lock past its end is over.
const suspendedAt = (now: Date) =>
  and(
    isNotNull(users.suspendedAt),
    or(isNull(users.suspendedUntil), sql`${users.suspendedUntil} > ${now}`),
  );

// Drizzle leaves a lone table's columns unqualified in a select list, so name the outer row.
const openReports = sql<number>`(select count(*) from ${reportTargets} where ${reportTargets.subjectId} = "users"."id" and ${reportTargets.status} = 'open')`;

// REQ-ADMIN-04 "Danh sách": purged accounts and those never completed are not listed or counted.
const listed = and(
  ne(users.accountStatus, 'deleted'),
  isNotNull(users.accountCompletedAt),
  isNotNull(users.username),
);

export type AdminUserListRow = Awaited<
  ReturnType<AdminUsersRepository['page']>
>['rows'][number];

@Injectable()
export class AdminUsersRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  private where(p: AdminUserListParams, now: Date): SQL | undefined {
    // AC2: username or email, no accents, no case; never the display name.
    const q = p.q ? normalizeTaskSearch(p.q) : '';
    return and(
      listed,
      q
        ? or(
            sql`position(${q} in lower(${users.username})) > 0`,
            sql`position(${q} in lower(coalesce(${users.email}, ''))) > 0`,
          )
        : undefined,
      p.status === 'suspended'
        ? suspendedAt(now)
        : p.status === 'pending_deletion'
          ? eq(users.accountStatus, 'pending_deletion')
          : p.status === 'active'
            ? and(
                eq(users.accountStatus, 'active'),
                sql`not coalesce(${suspendedAt(now)}, false)`,
              )
            : undefined,
    );
  }

  async page(p: AdminUserListParams, now: Date) {
    const where = this.where(p, now);
    const by = p.dir === 'asc' ? asc : desc;
    // ponytail: last_active sorts like created_at until user_daily_activity exists, P4-A4.8 (#182).
    const first = p.sort === 'open_reports' ? [by(openReports)] : [];
    const [rows, [total]] = await Promise.all([
      this.db
        .select({
          id: users.id,
          username: users.username,
          email: users.email,
          avatarKey: users.avatarKey,
          accountStatus: users.accountStatus,
          deletionRequestedAt: users.deletionRequestedAt,
          suspendedAt: users.suspendedAt,
          suspendedUntil: users.suspendedUntil,
          suspensionReason: users.suspensionReason,
          createdAt: users.createdAt,
          openReports: openReports.mapWith(Number),
        })
        .from(users)
        .where(where)
        // REQ-ADMIN-01: ties, and every other order, newest account first.
        .orderBy(
          ...first,
          p.sort === 'open_reports'
            ? desc(users.createdAt)
            : by(users.createdAt),
          p.sort === 'open_reports' ? desc(users.id) : by(users.id),
        )
        .limit(p.page_size)
        .offset((p.page - 1) * p.page_size),
      this.db.select({ n: count() }).from(users).where(where),
    ]);
    return { rows, total: total?.n ?? 0 };
  }

  async user(id: bigint) {
    const [row] = await this.db
      .select()
      .from(users)
      .where(and(eq(users.id, id), isNotNull(users.accountCompletedAt)))
      .limit(1);
    return row;
  }

  // Owned first, then the newest joined (spec W2 "Khối Server").
  servers(userId: bigint) {
    return this.db
      .select({
        id: servers.id,
        name: servers.name,
        iconKey: servers.iconKey,
        ownerId: servers.ownerId,
        joinedAt: serverMembers.joinedAt,
        memberCount:
          sql<number>`(select count(*) from ${serverMembers} where ${serverMembers.serverId} = ${servers.id})`.mapWith(
            Number,
          ),
      })
      .from(serverMembers)
      .innerJoin(servers, eq(servers.id, serverMembers.serverId))
      .where(and(eq(serverMembers.userId, userId), isNull(servers.deletedAt)))
      .orderBy(
        sql`${servers.ownerId} = ${userId} desc`,
        desc(serverMembers.joinedAt),
        desc(servers.id),
      )
      .limit(100);
  }

  // The servers the lock in place handed on ("Tự động" rows since it began, REQ-SAFE-02 AC3).
  async passedOnSince(userId: bigint, since: Date) {
    const [row] = await this.db
      .select({ n: count() })
      .from(platformAuditLogs)
      .where(
        and(
          eq(platformAuditLogs.actionType, 'SERVER_OWNER_TRANSFER'),
          sql`${platformAuditLogs.details}->>'from_user_id' = ${String(userId)}`,
          sql`${platformAuditLogs.createdAt} >= ${since}`,
        ),
      );
    return (row?.n ?? 0) > 0;
  }
}

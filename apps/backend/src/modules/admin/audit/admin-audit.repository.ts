import { Inject, Injectable } from '@nestjs/common';
import type { AdminAuditAction } from '@nezfocus/shared';
import {
  and,
  count,
  desc,
  eq,
  gt,
  gte,
  inArray,
  isNull,
  lt,
  or,
  sql,
  type SQL,
} from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { DB, type Db } from '../../../db/db.module.js';
import { reports, reportTargets } from '../../safety/reports.schema.js';
import { servers } from '../../servers/servers.schema.js';
import { users } from '../../users/users.schema.js';
import { adminAccounts, platformAuditLogs as logs } from '../admin.schema.js';

export type AuditActor = { admin: bigint } | 'cli' | 'system';

export type AuditFilter = {
  actor?: AuditActor;
  actions?: AdminAuditAction[];
  since?: Date;
  before?: Date;
};

const actorAdmin = alias(adminAccounts, 'actor_admin');
const targetAdmin = alias(adminAccounts, 'target_admin');
const targetUser = alias(users, 'target_user');
const author = alias(users, 'author');
const fromOwner = alias(users, 'from_owner');
const toOwner = alias(users, 'to_owner');

const userIdIn = (key: string) => sql`(${logs.details}->>${key})::bigint`;

// REQ-ADMIN-06: read only. platform_audit_logs has no "who" column besides admin_id, so a row
// without an admin is the CLI menu's when it is about an admin account, else the system's
// (only SERVER_OWNER_TRANSFER today, SRS 8.2 / 4.11).
@Injectable()
export class AdminAuditRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  where(f: AuditFilter): SQL | undefined {
    const byAdminCli = sql`${logs.actionType} LIKE 'ADMIN\\_%'`;
    return and(
      f.actor === 'cli'
        ? and(isNull(logs.adminId), byAdminCli)
        : f.actor === 'system'
          ? and(isNull(logs.adminId), sql`NOT (${byAdminCli})`)
          : f.actor
            ? eq(logs.adminId, f.actor.admin)
            : undefined,
      f.actions?.length
        ? or(
            inArray(logs.actionType, f.actions),
            // AC4: one row for a lock that deleted the message; "Xóa tin" finds it too.
            f.actions.includes('MESSAGE_DELETE')
              ? and(
                  eq(logs.actionType, 'USER_SUSPEND'),
                  sql`${logs.details}->>'message_deleted' = 'true'`,
                )
              : undefined,
          )
        : undefined,
      f.since ? gte(logs.createdAt, f.since) : undefined,
      f.before ? lt(logs.createdAt, f.before) : undefined,
    );
  }

  async total(where: SQL | undefined) {
    const [row] = await this.db.select({ n: count() }).from(logs).where(where);
    return row?.n ?? 0;
  }

  // How many rows of the filter come before the entry (newest first), or null when the filter
  // does not keep it.
  async rowsBefore(where: SQL | undefined, entryId: bigint) {
    const [entry] = await this.db
      .select({ at: logs.createdAt })
      .from(logs)
      .where(and(where, eq(logs.id, entryId)));
    if (!entry) return null;
    const [row] = await this.db
      .select({ n: count() })
      .from(logs)
      .where(
        and(
          where,
          or(
            gt(logs.createdAt, entry.at),
            and(eq(logs.createdAt, entry.at), gt(logs.id, entryId)),
          ),
        ),
      );
    return row?.n ?? 0;
  }

  page(where: SQL | undefined, offset: number, limit: number) {
    return (
      this.db
        .select({
          log: logs,
          actorName: actorAdmin.displayName,
          targetEmail: targetAdmin.email,
          caseNo: reportTargets.caseNo,
          reportCount: sql<number>`(SELECT count(*)::int FROM ${reports} WHERE ${reports.reportTargetId} = ${logs.reportTargetId})`,
          user: {
            username: targetUser.username,
            status: targetUser.accountStatus,
          },
          author: {
            id: author.id,
            username: author.username,
            status: author.accountStatus,
          },
          server: {
            name: servers.name,
            deletedAt: servers.deletedAt,
            removedAt: servers.removedAt,
          },
          fromOwner: {
            username: fromOwner.username,
            status: fromOwner.accountStatus,
          },
          toOwner: {
            username: toOwner.username,
            status: toOwner.accountStatus,
          },
        })
        .from(logs)
        .leftJoin(actorAdmin, eq(actorAdmin.id, logs.adminId))
        .leftJoin(
          targetAdmin,
          and(eq(logs.targetType, 'admin'), eq(targetAdmin.id, logs.targetId)),
        )
        .leftJoin(reportTargets, eq(reportTargets.id, logs.reportTargetId))
        .leftJoin(
          targetUser,
          and(eq(logs.targetType, 'user'), eq(targetUser.id, logs.targetId)),
        )
        // The author of a message: in details, or the subject of the case for a dismissal.
        .leftJoin(
          author,
          and(
            eq(logs.targetType, 'message'),
            eq(
              author.id,
              sql`coalesce(${userIdIn('user_id')}, ${reportTargets.subjectId})`,
            ),
          ),
        )
        .leftJoin(
          servers,
          and(eq(logs.targetType, 'server'), eq(servers.id, logs.targetId)),
        )
        .leftJoin(fromOwner, eq(fromOwner.id, userIdIn('from_user_id')))
        .leftJoin(toOwner, eq(toOwner.id, userIdIn('to_user_id')))
        .where(where)
        .orderBy(desc(logs.createdAt), desc(logs.id))
        .offset(offset)
        .limit(limit)
    );
  }
}

export type AuditRow = Awaited<
  ReturnType<AdminAuditRepository['page']>
>[number];

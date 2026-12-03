import { Inject, Injectable } from '@nestjs/common';
import {
  normalizeTaskSearch,
  type AdminServerListParams,
} from '@nezfocus/shared';
import {
  and,
  asc,
  count,
  desc,
  eq,
  inArray,
  isNull,
  sql,
  type SQL,
} from 'drizzle-orm';
import { DB, type Db } from '../../../db/db.module.js';
import { reportTargets } from '../../safety/reports.schema.js';
import {
  ChannelTypeCode,
  channels,
  serverMembers,
  servers,
} from '../../servers/servers.schema.js';
import { users } from '../../users/users.schema.js';
import { aboutServer } from '../reports/admin-reports.repository.js';

// Drizzle leaves a lone table's columns unqualified in a select list, so name the outer row.
const outer = sql`"servers"."id"`;
const memberCount = sql<number>`(select count(*) from ${serverMembers} where ${serverMembers.serverId} = ${outer})`;
// Counted as the queue counts them (REQ-ADMIN-05): the server and its messages.
const openReports = sql<number>`(select count(*) from ${reportTargets} where ${reportTargets.status} = 'open' and ${aboutServer(outer)})`;

@Injectable()
export class AdminServersRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  // REQ-ADMIN-05: deleted and removed servers are not listed (a removal deletes too).
  private where(p: AdminServerListParams): SQL | undefined {
    const q = p.q ? normalizeTaskSearch(p.q) : '';
    return and(
      isNull(servers.deletedAt),
      q ? sql`position(${q} in ${servers.nameSearch}) > 0` : undefined,
    );
  }

  async page(p: AdminServerListParams) {
    const where = this.where(p);
    const by = p.dir === 'asc' ? asc : desc;
    const first =
      p.sort === 'member_count'
        ? [by(memberCount)]
        : p.sort === 'open_reports'
          ? [by(openReports)]
          : [];
    const newest = p.sort === 'created_at' ? by : desc;
    const [rows, [total]] = await Promise.all([
      this.db
        .select({
          id: servers.id,
          name: servers.name,
          iconKey: servers.iconKey,
          ownerId: servers.ownerId,
          ownerUsername: users.username,
          ownerStatus: users.accountStatus,
          createdAt: servers.createdAt,
          memberCount: memberCount.mapWith(Number),
          openReports: openReports.mapWith(Number),
        })
        .from(servers)
        .innerJoin(users, eq(users.id, servers.ownerId))
        .where(where)
        // REQ-ADMIN-01: ties, and every other order, newest server first.
        .orderBy(...first, newest(servers.createdAt), newest(servers.id))
        .limit(p.page_size)
        .offset((p.page - 1) * p.page_size),
      this.db.select({ n: count() }).from(servers).where(where),
    ]);
    return { rows, total: total?.n ?? 0 };
  }

  // Deleted, removed and purged rows too: the page stays readable (REQ-ADMIN-05, CR-29 A14).
  async server(id: bigint) {
    const [row] = await this.db
      .select({
        server: servers,
        owner: {
          id: users.id,
          username: users.username,
          accountStatus: users.accountStatus,
          suspendedAt: users.suspendedAt,
          suspendedUntil: users.suspendedUntil,
          suspensionReason: users.suspensionReason,
        },
        memberCount: memberCount.mapWith(Number),
      })
      .from(servers)
      .innerJoin(users, eq(users.id, servers.ownerId))
      .where(eq(servers.id, id))
      .limit(1);
    return row;
  }

  // Text and voice channels still there; categories are not channels to an admin.
  async channelCount(serverId: bigint) {
    const [row] = await this.db
      .select({ n: count() })
      .from(channels)
      .where(
        and(
          eq(channels.serverId, serverId),
          isNull(channels.deletedAt),
          inArray(channels.type, [ChannelTypeCode.text, ChannelTypeCode.voice]),
        ),
      );
    return row?.n ?? 0;
  }
}

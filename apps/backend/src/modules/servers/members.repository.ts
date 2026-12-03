import { Inject, Injectable } from '@nestjs/common';
import { and, eq, sql, type SQL } from 'drizzle-orm';
import { DB, type Db } from '../../db/db.module.js';
import { shownUser } from '../users/shown-user.js';
import { users } from '../users/users.schema.js';
import { serverMemberRoles, serverMembers } from './servers.schema.js';

export type MemberRow = {
  userId: bigint;
  username: string | null;
  displayName: string | null;
  avatarKey: string | null;
  roleIds: string[];
  joinedAt: Date;
  timeoutUntil: Date | null;
  timeoutReason: string | null;
  canOwn: boolean;
};

// 08 S-SET-08 A1 (CR-29): a hint for the Owner picker, by the database clock; transfer() checks
// again with the Clock (40303).
const canOwn = sql<boolean>`(${users.accountStatus} = 'active' AND (${users.suspendedAt} IS NULL OR ${users.suspendedUntil} <= now()))`;

const roleIds = sql<string[]>`coalesce((
  SELECT array_agg(${serverMemberRoles.roleId}::text ORDER BY ${serverMemberRoles.roleId})
  FROM ${serverMemberRoles}
  WHERE ${serverMemberRoles.serverId} = ${serverMembers.serverId}
    AND ${serverMemberRoles.userId} = ${serverMembers.userId}
), '{}')`;

// REQ-ROLE-04: who is in a server, with what S-SET-03 and S-HOME-03 show of them.
@Injectable()
export class MembersRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  // Unsorted: the Vietnamese order is compareMembers, in the service.
  list(serverId: bigint): Promise<MemberRow[]> {
    return this.select(eq(serverMembers.serverId, serverId));
  }

  async one(serverId: bigint, userId: bigint): Promise<MemberRow | undefined> {
    const [row] = await this.select(
      and(
        eq(serverMembers.serverId, serverId),
        eq(serverMembers.userId, userId),
      )!,
    );
    return row;
  }

  private select(where: SQL) {
    return this.db
      .select({
        userId: serverMembers.userId,
        ...shownUser,
        roleIds,
        joinedAt: serverMembers.joinedAt,
        timeoutUntil: serverMembers.timeoutUntil,
        timeoutReason: serverMembers.timeoutReason,
        canOwn,
      })
      .from(serverMembers)
      .innerJoin(users, eq(users.id, serverMembers.userId))
      .where(where);
  }
}

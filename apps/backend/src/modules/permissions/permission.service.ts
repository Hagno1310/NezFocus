import { ErrorCode } from '@nezfocus/shared';
import { AppError } from '../../common/app-error.js';

export type PermissionScope = { serverId: bigint } | { channelId: bigint };

// REQ-ROLE-05: what an actor's top role lets them do to another member.
export type Hierarchy = { canAct: boolean; canTimeOut: boolean };

// REQ-ROLE-08: every endpoint and Gateway event checks permissions here, and only here.
// Owner: permissions (A). Inject the abstract class; DbPermissionService runs it.
export abstract class PermissionService {
  // Several bits OR-ed means all of them; a channel scope applies overwrites (SRS 8.5.2).
  abstract can(
    userId: bigint,
    scope: PermissionScope,
    permission: bigint,
  ): Promise<boolean>;

  // REQ-SAFE-01 AC4 (CR-28 #44a): the bitmap the roles grant, a running timeout aside.
  abstract byRole(userId: bigint, scope: PermissionScope): Promise<bigint>;

  // null when either is not a member of the server.
  abstract hierarchy(
    serverId: bigint,
    actorId: bigint,
    targetId: bigint,
  ): Promise<Hierarchy | null>;

  // Same check, but throws 40302 so an endpoint can stop in one line.
  async require(userId: bigint, scope: PermissionScope, permission: bigint) {
    if (!(await this.can(userId, scope, permission))) {
      throw new AppError(ErrorCode.Forbidden, 'missing permission');
    }
  }

  // The same check for many users; DbPermissionService reads the server's roles once.
  async whoCan(
    userIds: bigint[],
    scope: PermissionScope,
    permission: bigint,
  ): Promise<Set<bigint>> {
    const out = new Set<bigint>();
    for (const id of userIds)
      if (await this.can(id, scope, permission)) out.add(id);
    return out;
  }
}

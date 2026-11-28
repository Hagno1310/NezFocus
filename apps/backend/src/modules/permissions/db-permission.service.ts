import { Injectable } from '@nestjs/common';
import {
  canActOnMember,
  canTimeOutMember,
  computeBasePermissions,
  computeChannelPermissions,
  hasPermission,
  type PermissionChannel,
  type PermissionMember,
  type PermissionOverwriteInput,
  type PermissionServer,
} from '@nezfocus/shared';
import { Clock } from '../../common/clock.js';
import { CHANNEL_TYPES } from '../servers/servers.dto.js';
import {
  OverwriteTargetCode,
  type OverwriteRow,
} from '../servers/servers.schema.js';
import { PermissionCache } from './permission-cache.js';
import {
  PermissionService,
  type PermissionScope,
} from './permission.service.js';
import {
  PermissionsRepository,
  type ChannelFacts,
  type ServerFacts,
} from './permissions.repository.js';

const toOverwrite = (o: OverwriteRow): PermissionOverwriteInput => ({
  targetId: o.targetId.toString(),
  type: o.targetType === OverwriteTargetCode.role ? 'role' : 'member',
  allow: o.allow,
  deny: o.deny,
});

// REQ-ROLE-08: the shared SRS 8.5.2 calculator over the DB, cached per server in Redis.
@Injectable()
export class DbPermissionService extends PermissionService {
  constructor(
    private readonly repo: PermissionsRepository,
    private readonly cache: PermissionCache,
    private readonly clock: Clock,
  ) {
    super();
  }

  async can(userId: bigint, scope: PermissionScope, permission: bigint) {
    return hasPermission(await this.permissionsIn(userId, scope), permission);
  }

  // The whole bitmap; 0 for a non-member, an unknown server, a deleted or DM channel.
  async permissionsIn(userId: bigint, scope: PermissionScope): Promise<bigint> {
    const at = await this.locate(scope);
    if (!at) return 0n;
    const field = `${userId}:${at.channel ? `c${at.channel.id}` : 's'}`;
    const cached = await this.cache.lookup(at.serverId, field);
    if (cached.bits !== null) return cached.bits;

    const facts = await this.repo.server(at.serverId, userId);
    if (!facts?.member) return 0n; // not cached: joining counts at once
    const now = this.clock.now();
    const bits = await this.compute(at, userId, facts, now);
    // A timeout ends by the clock, not by an invalidation.
    const timedOut =
      !!facts.member.timeoutUntil && facts.member.timeoutUntil > now;
    if (!timedOut) await cached.save(bits);
    return bits;
  }

  // REQ-SAFE-01 AC4 (CR-28 #44a): what the roles grant, a running timeout aside. Not cached.
  async byRole(userId: bigint, scope: PermissionScope): Promise<bigint> {
    const at = await this.locate(scope);
    if (!at) return 0n;
    const facts = await this.repo.server(at.serverId, userId);
    if (!facts?.member) return 0n;
    const member = { ...facts.member, timeoutUntil: null };
    return this.compute(at, userId, { ...facts, member }, this.clock.now());
  }

  // REQ-ROLE-05 hierarchy of actor over target; null when either is not a member.
  async hierarchy(serverId: bigint, actorId: bigint, targetId: bigint) {
    const [actor, target] = await Promise.all([
      this.repo.server(serverId, actorId),
      this.repo.server(serverId, targetId),
    ]);
    if (!actor?.member || !target?.member) return null;
    const server = this.toServer(serverId, actor);
    const a = this.toMember(actorId, actor);
    const t = this.toMember(targetId, target);
    return {
      canAct: canActOnMember(server, a, t),
      canTimeOut: canTimeOutMember(server, a, t),
    };
  }

  private async locate(
    scope: PermissionScope,
  ): Promise<{ serverId: bigint; channel?: ChannelFacts } | undefined> {
    if (!('channelId' in scope)) return { serverId: scope.serverId };
    const channel = await this.repo.channel(scope.channelId);
    // REQ-DM-01 (chốt 25/11/2026): a DM is never under RBAC; DmAccessPolicy decides.
    if (!channel?.serverId || channel.deletedAt) return undefined;
    return { serverId: channel.serverId, channel };
  }

  private compute(
    at: { serverId: bigint; channel?: ChannelFacts },
    userId: bigint,
    facts: ServerFacts,
    now: Date,
  ) {
    return at.channel
      ? this.inChannel(at.serverId, userId, facts, at.channel, now)
      : Promise.resolve(
          computeBasePermissions(
            this.toServer(at.serverId, facts),
            this.toMember(userId, facts),
            now,
          ),
        );
  }

  private async inChannel(
    serverId: bigint,
    userId: bigint,
    facts: ServerFacts,
    channel: ChannelFacts,
    now: Date,
  ) {
    const ids = channel.parentId
      ? [channel.id, channel.parentId]
      : [channel.id];
    const rows = await this.repo.overwrites(ids);
    const overwritesOf = (id: bigint) =>
      rows.filter((o) => o.channelId === id).map(toOverwrite);
    const input: PermissionChannel = {
      type: CHANNEL_TYPES[channel.type]!,
      overwrites: overwritesOf(channel.id),
      permissionsSynced: channel.permissionsSynced,
      parent: channel.parentId
        ? { overwrites: overwritesOf(channel.parentId) }
        : null,
    };
    return computeChannelPermissions(
      this.toServer(serverId, facts),
      this.toMember(userId, facts),
      input,
      now,
    );
  }

  private toServer(serverId: bigint, facts: ServerFacts): PermissionServer {
    return {
      id: serverId.toString(),
      ownerId: facts.ownerId.toString(),
      roles: facts.roles.map((r) => ({ ...r, id: r.id.toString() })),
    };
  }

  private toMember(userId: bigint, facts: ServerFacts): PermissionMember {
    return {
      userId: userId.toString(),
      roleIds: facts.member!.roleIds.map(String),
      timeoutUntil: facts.member!.timeoutUntil,
    };
  }
}

import { Inject, Injectable } from '@nestjs/common';
import { and, count, eq, inArray, isNull, or } from 'drizzle-orm';
import { DB, type Db } from '../../db/db.module.js';
import { attachments } from '../attachments/attachments.schema.js';
import { friendships } from '../friends/friends.schema.js';
import { messages } from '../messaging/messages.schema.js';
import { toMessageAuthor } from '../messaging/messages.dto.js';
import {
  channels,
  roles,
  serverMembers,
  servers,
} from '../servers/servers.schema.js';
import { users } from '../users/users.schema.js';

const big = (ids: Iterable<string>) => [...new Set(ids)].map(BigInt);

// Read-only: what an inbox row shows from other modules' tables (REQ-NOTIF-05, NFR-I18N-04).
@Injectable()
export class InboxSourcesRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  async people(ids: Iterable<string>) {
    const want = big(ids);
    if (!want.length) return new Map();
    const rows = await this.db
      .select({
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarKey: users.avatarKey,
      })
      .from(users)
      .where(inArray(users.id, want));
    return new Map(rows.map((r) => [String(r.id), toMessageAuthor(r)]));
  }

  // A removed server keeps its name (server_removed, moderation of a deleted server).
  async servers(ids: Iterable<string>) {
    const want = big(ids);
    if (!want.length) return new Map<string, string>();
    const rows = await this.db
      .select({ id: servers.id, name: servers.name })
      .from(servers)
      .where(inArray(servers.id, want));
    return new Map(rows.map((r) => [String(r.id), r.name]));
  }

  // SRS 8.2 channels.type: 1 text, 2 voice, 3 / 4 DM.
  async channels(ids: Iterable<string>) {
    const want = big(ids);
    if (!want.length)
      return new Map<string, { name: string | null; type: number }>();
    const rows = await this.db
      .select({ id: channels.id, name: channels.name, type: channels.type })
      .from(channels)
      .where(inArray(channels.id, want));
    return new Map(
      rows.map((r) => [String(r.id), { name: r.name, type: r.type }]),
    );
  }

  async roles(ids: Iterable<string>) {
    const want = big(ids);
    if (!want.length) return new Map<string, string>();
    const rows = await this.db
      .select({ id: roles.id, name: roles.name })
      .from(roles)
      .where(inArray(roles.id, want));
    return new Map(rows.map((r) => [String(r.id), r.name]));
  }

  // Messages not deleted, with their image count (C-31 preview).
  async messages(ids: Iterable<string>) {
    const want = big(ids);
    const out = new Map<string, { content: string; images: number }>();
    if (!want.length) return out;
    const rows = await this.db
      .select({ id: messages.id, content: messages.content })
      .from(messages)
      .where(and(inArray(messages.id, want), isNull(messages.deletedAt)));
    const files = await this.db
      .select({ id: attachments.messageId, n: count() })
      .from(attachments)
      .where(inArray(attachments.messageId, want))
      .groupBy(attachments.messageId);
    const images = new Map(files.map((f) => [String(f.id), f.n]));
    for (const r of rows)
      out.set(String(r.id), {
        content: r.content,
        images: images.get(String(r.id)) ?? 0,
      });
    return out;
  }

  // The pair's friendship as seen by userId: status and the note of a pending request.
  async friendships(userId: bigint, others: Iterable<string>) {
    const want = big(others);
    const out = new Map<string, { status: number; note: string | null }>();
    if (!want.length) return out;
    const rows = await this.db
      .select({
        low: friendships.userIdLow,
        high: friendships.userIdHigh,
        status: friendships.status,
        note: friendships.requestMessage,
      })
      .from(friendships)
      .where(
        or(
          and(
            eq(friendships.userIdLow, userId),
            inArray(friendships.userIdHigh, want),
          ),
          and(
            eq(friendships.userIdHigh, userId),
            inArray(friendships.userIdLow, want),
          ),
        ),
      );
    for (const r of rows)
      out.set(String(r.low === userId ? r.high : r.low), {
        status: r.status,
        note: r.note,
      });
    return out;
  }

  // Servers (not deleted) userId is a member of, among ids.
  async memberOf(userId: bigint, ids: Iterable<string>) {
    const want = big(ids);
    if (!want.length) return new Set<string>();
    const rows = await this.db
      .select({ id: serverMembers.serverId })
      .from(serverMembers)
      .innerJoin(servers, eq(servers.id, serverMembers.serverId))
      .where(
        and(
          eq(serverMembers.userId, userId),
          inArray(serverMembers.serverId, want),
          isNull(servers.deletedAt),
        ),
      );
    return new Set(rows.map((r) => String(r.id)));
  }
}

import { Inject, Injectable } from '@nestjs/common';
import { messageTypeCode } from '@nezfocus/shared';
import { and, eq, inArray, isNull, sql, type SQL } from 'drizzle-orm';
import { DB, type Db } from '../../db/db.module.js';
import { channelRecipients } from '../channels/dm.schema.js';
import {
  ChannelTypeCode,
  channels,
  serverMemberRoles,
  serverMembers,
} from '../servers/servers.schema.js';
import { messages, readStates } from './messages.schema.js';

export type ChannelReadState = {
  channelId: bigint;
  serverId: bigint | null;
  lastMessageId: bigint | null;
  lastReadMessageId: bigint; // 0 = nothing read
  mentionCount: number;
  unreadCount: number; // DMs and voice channel chats; 0 in a text channel
};

// C-32 DMRow badge, and the room's chat button (S-HOME-08 › Chốt khi làm code #2, #3): messages
// after my last read, not mine, not deleted; system ones count too.
const unreadCount = (
  userId: bigint,
  channelId: SQL | bigint,
  lastRead: SQL | bigint,
) =>
  sql<number>`(SELECT count(*)::int FROM ${messages}
    WHERE ${messages.channelId} = ${channelId}
      AND ${messages.id} > ${lastRead}
      AND ${messages.authorId} <> ${userId}
      AND ${messages.deletedAt} IS NULL)`;

// REQ-NOTIF-01 read state (SRS 8.2 read_states).
@Injectable()
export class ReadStatesRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  // NOTIF-01: last read never moves back; mention_count = the messages that concern me after it.
  async ack(userId: bigint, channelId: bigint, messageId: bigint) {
    return this.db.transaction(async (tx) => {
      const [row] = await tx
        .insert(readStates)
        .values({ userId, channelId, lastReadMessageId: messageId })
        .onConflictDoUpdate({
          target: [readStates.userId, readStates.channelId],
          set: {
            lastReadMessageId: sql`GREATEST(${readStates.lastReadMessageId}, ${messageId})`,
            updatedAt: sql`now()`,
          },
        })
        .returning({ lastRead: readStates.lastReadMessageId });
      const lastRead = row!.lastRead;
      const [{ n }] = (await tx
        .select({ n: sql<number>`count(*)::int` })
        .from(messages)
        .innerJoin(channels, eq(channels.id, messages.channelId))
        .where(
          and(
            eq(messages.channelId, channelId),
            sql`${messages.id} > ${lastRead}`,
            sql`${messages.authorId} <> ${userId}`,
            isNull(messages.deletedAt),
            eq(messages.type, messageTypeCode.default),
            sql`${channels.serverId} IS NOT NULL`,
            // REQ-MSG-03 (CR-12): mentioned me, everyone, a role I have, or replied to me.
            // ponytail: a @here counts here even if I was offline then (chốt 22/11/2026).
            sql`(${userId} = ANY(${messages.mentionUserIds})
              OR ${messages.mentionEveryone}
              OR ${messages.mentionRoleIds} && ARRAY(
                SELECT ${serverMemberRoles.roleId} FROM ${serverMemberRoles}
                WHERE ${serverMemberRoles.serverId} = ${channels.serverId}
                  AND ${serverMemberRoles.userId} = ${userId})
              OR EXISTS (SELECT 1 FROM ${messages} AS original
                WHERE original.id = ${messages.replyToId}
                  AND original.author_id = ${userId}))`,
          ),
        )) as [{ n: number }];
      await tx
        .update(readStates)
        .set({ mentionCount: n })
        .where(
          and(
            eq(readStates.userId, userId),
            eq(readStates.channelId, channelId),
          ),
        );
      const [{ unread }] = (await tx
        .select({
          unread: sql<number>`CASE WHEN ${channels.serverId} IS NULL
            OR ${channels.type} = ${ChannelTypeCode.voice}
            THEN ${unreadCount(userId, channelId, lastRead)} ELSE 0 END`,
        })
        .from(channels)
        .where(eq(channels.id, channelId))) as [{ unread: number }];
      return { lastRead, mentionCount: n, unreadCount: unread };
    });
  }

  // Chốt 22/11/2026: what was in the server before I joined counts as read, a rejoin too.
  async markServerRead(userId: bigint, serverId: bigint) {
    await this.db
      .insert(readStates)
      .select(
        this.db
          .select({
            userId: sql`${userId}`.as('user_id'),
            channelId: channels.id,
            lastReadMessageId: sql`COALESCE(${channels.lastMessageId}, 0)`.as(
              'last_read_message_id',
            ),
            mentionCount: sql`0`.as('mention_count'),
            updatedAt: sql`now()`.as('updated_at'),
          })
          .from(channels)
          .where(
            and(eq(channels.serverId, serverId), isNull(channels.deletedAt)),
          ),
      )
      .onConflictDoUpdate({
        target: [readStates.userId, readStates.channelId],
        set: {
          lastReadMessageId: sql`excluded.last_read_message_id`,
          mentionCount: 0,
          updatedAt: sql`now()`,
        },
      });
  }

  // READY: every live text and voice channel (DEC-35) of my servers, read state or not, and my
  // DMs not closed (chốt 25/11/2026); the caller filters server channels by view.
  async forUser(userId: bigint): Promise<ChannelReadState[]> {
    const inServers = await this.db
      .select({
        channelId: channels.id,
        serverId: channels.serverId,
        lastMessageId: channels.lastMessageId,
        lastReadMessageId: readStates.lastReadMessageId,
        mentionCount: readStates.mentionCount,
        unreadCount: sql<number>`CASE WHEN ${channels.type} = ${ChannelTypeCode.voice}
          THEN ${unreadCount(
            userId,
            sql`${channels.id}`,
            sql`COALESCE(${readStates.lastReadMessageId}, 0)`,
          )} ELSE 0 END`,
      })
      .from(channels)
      .innerJoin(
        serverMembers,
        and(
          eq(serverMembers.serverId, channels.serverId),
          eq(serverMembers.userId, userId),
        ),
      )
      .leftJoin(
        readStates,
        and(
          eq(readStates.channelId, channels.id),
          eq(readStates.userId, userId),
        ),
      )
      .where(
        and(
          inArray(channels.type, [ChannelTypeCode.text, ChannelTypeCode.voice]),
          isNull(channels.deletedAt),
        ),
      );
    const inDms = await this.db
      .select({
        channelId: channels.id,
        serverId: channels.serverId,
        lastMessageId: channels.lastMessageId,
        lastReadMessageId: readStates.lastReadMessageId,
        mentionCount: readStates.mentionCount,
        unreadCount: unreadCount(
          userId,
          sql`${channels.id}`,
          sql`COALESCE(${readStates.lastReadMessageId}, 0)`,
        ),
      })
      .from(channelRecipients)
      .innerJoin(channels, eq(channels.id, channelRecipients.channelId))
      .leftJoin(
        readStates,
        and(
          eq(readStates.channelId, channels.id),
          eq(readStates.userId, userId),
        ),
      )
      .where(
        and(
          eq(channelRecipients.userId, userId),
          eq(channelRecipients.closed, false),
          isNull(channels.deletedAt),
        ),
      );
    return [...inServers, ...inDms].map((r) => ({
      ...r,
      lastReadMessageId: r.lastReadMessageId ?? 0n,
      mentionCount: r.mentionCount ?? 0,
    }));
  }

  async messageInChannel(channelId: bigint, messageId: bigint) {
    const [row] = await this.db
      .select({ id: messages.id })
      .from(messages)
      .where(
        and(eq(messages.id, messageId), eq(messages.channelId, channelId)),
      );
    return !!row;
  }
}

import { Injectable } from '@nestjs/common';
import {
  ErrorCode,
  NOTIFICATION_PAGE,
  parseMentions,
  Permission,
  type InboxItem,
  type MarkNotificationsReadRequest,
  type MessageAuthor,
  type NotificationPage,
} from '@nezfocus/shared';
import { AppError } from '../../common/app-error.js';
import { Clock } from '../../common/clock.js';
import { BlockQuery } from '../friends/block-query.js';
import { FriendshipStatus } from '../friends/friends.schema.js';
import { EventPublisher } from '../gateway/event-publisher.js';
import {
  PermissionService,
  type PermissionScope,
} from '../permissions/permission.service.js';
import { ChannelTypeCode } from '../servers/servers.schema.js';
import { SettingsService } from '../users/settings.service.js';
import { inboxNeeds, isVisible, str, type Seen } from './inbox-rules.js';
import { InboxSourcesRepository } from './inbox-sources.repository.js';
import { NotificationsRepository } from './notifications.repository.js';
import type { NotificationRow } from './notifications.schema.js';
import { mentionText } from './push-text.js';

const defined = <T>(v: T | undefined): v is T => v !== undefined;

// Who the title names (spec 06 › Nội dung chữ): report_reviewed names the reported person.
const personOf = (r: NotificationRow) =>
  str(r.type === 'report_reviewed' ? r.data.subject_id : r.data.actor_id);

const gone = (id: string): MessageAuthor => ({
  id,
  username: null,
  display_name: null,
  avatar: null,
});

// SRS 8.2 channels.type: Group DM (4) reads as a DM too.
const isDm = (type: number) => type >= ChannelTypeCode.dm;
const channelKind = (type: number) =>
  type === ChannelTypeCode.voice ? 'voice' : isDm(type) ? 'dm' : 'text';

// REQ-NOTIF-05: the inbox as the user may see it now. Owner: notifications (B).
@Injectable()
export class InboxService {
  constructor(
    private readonly repo: NotificationsRepository,
    private readonly sources: InboxSourcesRepository,
    private readonly permissions: PermissionService,
    private readonly blocks: BlockQuery,
    private readonly settings: SettingsService,
    private readonly events: EventPublisher,
    private readonly clock: Clock,
  ) {}

  // Hidden rows are skipped, so a page scans on until it has 30 or the inbox ends.
  async page(userId: bigint, before?: bigint): Promise<NotificationPage> {
    const shown: NotificationRow[] = [];
    let cursor = before;
    let more = true;
    while (shown.length < NOTIFICATION_PAGE && more) {
      const rows = await this.repo.page(userId, cursor, NOTIFICATION_PAGE);
      more = rows.length === NOTIFICATION_PAGE;
      if (!rows.length) break;
      cursor = rows.at(-1)!.id;
      const seen = await this.seen(userId, rows);
      shown.push(...rows.filter((r) => isVisible(r, seen)));
    }
    const items = shown.slice(0, NOTIFICATION_PAGE);
    const next =
      shown.length > NOTIFICATION_PAGE
        ? items.at(-1)!.id
        : more
          ? cursor
          : null;
    return {
      items: await this.items(userId, items),
      next_cursor: next === null || next === undefined ? null : String(next),
      unread_count: await this.unreadCount(userId),
    };
  }

  // Badge (C-03): counted on what is listed, not on the table.
  async unreadCount(userId: bigint) {
    const rows = await this.repo.unread(userId);
    const seen = await this.seen(userId, rows);
    return rows.filter((r) => isVisible(r, seen)).length;
  }

  // AC2 / AC3 / AC7; AC4: one id that is not mine (or gone) → 40401, nothing marked.
  // AC8: never a MESSAGE_ACK; the channel's read state stays (CR-21).
  async markRead(userId: bigint, body: MarkNotificationsReadRequest) {
    const now = this.clock.now();
    if ('ids' in body) {
      const ids = [...new Set(body.ids)].map(BigInt);
      if ((await this.repo.owned(userId, ids)) !== ids.length)
        throw new AppError(ErrorCode.NotFound, 'notification not found');
      await this.repo.markRead(userId, ids, now);
    } else await this.repo.markAllRead(userId, BigInt(body.before_id), now);
    await this.events.toUser(userId, 'NOTIFICATION_READ', body);
  }

  // The rows as the inbox shows them: names, channel, the message as it reads now.
  async items(userId: bigint, rows: NotificationRow[]): Promise<InboxItem[]> {
    if (!rows.length) return [];
    const data = (k: string) => rows.map((r) => str(r.data[k])).filter(defined);
    const messageIds = rows
      .filter((r) => r.type === 'mention' || r.type === 'reply')
      .map((r) => str(r.data.message_id))
      .filter(defined);
    const requests = rows
      .filter((r) => r.type === 'friend_request')
      .map((r) => str(r.data.actor_id))
      .filter(defined);
    const [servers, channels, roles, texts, friends, settings] =
      await Promise.all([
        this.sources.servers(data('server_id')),
        this.sources.channels(data('channel_id')),
        this.sources.roles(data('role_id')),
        this.sources.messages(messageIds),
        this.sources.friendships(userId, requests),
        // Only previews need the locale; a user without settings still gets the item.
        messageIds.length ? this.settings.get(userId).catch(() => null) : null,
      ]);
    // People named in the title, and in the previews' mentions ("@An …").
    const tokens = [...texts.values()].map((m) => parseMentions(m.content));
    const people = await this.sources.people([
      ...rows.map(personOf).filter(defined),
      ...tokens.flatMap((t) => t.mention_user_ids),
    ]);
    const tokenRoles = await this.sources.roles(
      tokens.flatMap((t) => t.mention_role_ids),
    );
    const tokenChannels = await this.sources.channels(
      tokens.flatMap((t) => t.mention_channel_ids),
    );
    const names = {
      users: new Map(
        [...people].flatMap(([id, p]) => {
          const name = p.display_name ?? p.username;
          return name ? [[id, name] as const] : [];
        }),
      ),
      roles: tokenRoles,
      channels: new Map(
        [...tokenChannels].flatMap(([id, c]) =>
          c.name ? [[id, c.name] as const] : [],
        ),
      ),
    };

    return rows.map((r) => {
      const person = personOf(r);
      const serverId = str(r.data.server_id);
      const serverName = serverId
        ? (servers.get(serverId) ?? str(r.data.server_name))
        : undefined;
      const channelId = str(r.data.channel_id);
      const channel = channelId ? channels.get(channelId) : undefined;
      const message = texts.get(str(r.data.message_id) ?? '');
      const friend = person ? friends.get(person) : undefined;
      return {
        id: String(r.id),
        type: r.type,
        data: r.data,
        task_id: r.taskId === null ? null : String(r.taskId),
        read: r.readAt !== null,
        created_at: r.createdAt.toISOString(),
        actor: person ? (people.get(person) ?? gone(person)) : null,
        server:
          serverId && serverName !== undefined
            ? { id: serverId, name: serverName }
            : null,
        channel:
          channelId && channel
            ? {
                id: channelId,
                name: isDm(channel.type) ? null : channel.name,
                type: channelKind(channel.type),
              }
            : null,
        role_name:
          r.data.via === 'role'
            ? (roles.get(str(r.data.role_id) ?? '') ?? null)
            : null,
        preview:
          (r.type === 'mention' || r.type === 'reply') && message
            ? {
                text: mentionText(
                  message.content,
                  names,
                  settings?.locale ?? 'vi',
                ),
                images: message.images,
              }
            : null,
        friend:
          r.type === 'friend_request' && friend
            ? friend.status === FriendshipStatus.accepted
              ? { state: 'accepted', message: null }
              : { state: 'pending', message: friend.note }
            : null,
      } as InboxItem;
    });
  }

  private async seen(userId: bigint, rows: NotificationRow[]): Promise<Seen> {
    const needs = rows.map(inboxNeeds);
    const pick = (k: 'actor' | 'channel' | 'member' | 'manage') => [
      ...new Set(needs.map((n) => n[k]).filter(defined)),
    ];
    const can = async (
      ids: string[],
      scope: (id: bigint) => PermissionScope,
      bit: bigint,
    ) => {
      const out = new Set<string>();
      for (const id of ids)
        if (await this.permissions.can(userId, scope(BigInt(id)), bit))
          out.add(id);
      return out;
    };
    const blocked = pick('actor').length
      ? new Set(
          [
            ...(await this.blocks.blockedIds(userId)),
            ...(await this.blocks.blockerIds(userId)),
          ].map(String),
        )
      : new Set<string>();
    return {
      blocked,
      viewable: await can(
        pick('channel'),
        (channelId) => ({ channelId }),
        Permission.VIEW_CHANNEL,
      ),
      memberOf: await this.sources.memberOf(userId, pick('member')),
      manages: await can(
        pick('manage'),
        (serverId) => ({ serverId }),
        Permission.MANAGE_MESSAGES,
      ),
    };
  }
}

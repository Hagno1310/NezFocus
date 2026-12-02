import { Injectable, Logger } from '@nestjs/common';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import { NotificationService } from '../notifications/notification-service.js';
import {
  MEMBER_BANNED,
  MEMBER_JOINED,
  type MemberBanned,
  type MemberJoined,
} from '../servers/member-events.js';
import { ServersRepository } from '../servers/servers.repository.js';
import {
  ROOM_SESSION_ENDED,
  ROOM_SESSION_STARTED,
  type RoomSessionEnded,
  type RoomSessionStarted,
} from '../study/room-session-events.js';
import {
  MESSAGE_CREATED,
  MESSAGES_REMOVED,
  type MessageCreated,
  type MessagesRemoved,
} from './message-events.js';
import { MessagesService } from './messages.service.js';
import { ReadStatesService } from './read-states.service.js';

// After the 201: what a new message or a new member sets off. A failure here is logged; the
// message itself is saved already.
@Injectable()
export class MessagingListener {
  private readonly logger = new Logger('MessagingListener');

  constructor(
    private readonly notifications: NotificationService,
    private readonly servers: ServersRepository,
    private readonly messages: MessagesService,
    private readonly readStates: ReadStatesService,
    private readonly emitter: EventEmitter2,
  ) {}

  // REQ-MSG-03 AC2, AC3 / NOTIF-05: one `mention` or `reply` item and +1 mention_count per
  // person (NOTIF-01 AC2). DMs and system messages: neither. My own message marks the channel read for me.
  @OnEvent(MESSAGE_CREATED, { promisify: true })
  async created({ message, serverId, concerned }: MessageCreated) {
    try {
      // Also a system message: my own "X đã tham gia server" is not unread for me.
      await this.readStates.read(
        BigInt(message.author.id),
        BigInt(message.channel_id),
        BigInt(message.id),
      );
      if (!serverId) return;
      const source = {
        actor_id: message.author.id,
        server_id: String(serverId),
        channel_id: message.channel_id,
        message_id: message.id,
      };
      // MSG-03 AC3: a reply to my message is a `reply` item, unless it also mentions me.
      for (const [userId, via] of concerned)
        if (via.via === 'reply')
          await this.notifications.create(BigInt(userId), 'reply', source);
        else
          await this.notifications.create(BigInt(userId), 'mention', {
            ...source,
            ...via,
          });
    } catch (err) {
      this.logger.error(`mentions of ${message.id}`, err);
    }
  }

  // REQ-MSG-11 / SRV-04 AC1: "X đã tham gia server" in the welcome channel; AC4: none when off.
  @OnEvent(MEMBER_JOINED, { promisify: true })
  async joined({ serverId, userId }: MemberJoined) {
    try {
      // Before the join message, so it is the first thing unread for everyone else.
      await this.readStates.markServerRead(userId, serverId);
      const server = await this.servers.summary(serverId);
      if (!server?.systemChannelId) return;
      await this.messages.createSystemMessage(
        server.systemChannelId,
        userId,
        'member_join',
        { user_id: String(userId) },
      );
    } catch (err) {
      this.logger.error(`join message ${serverId}/${userId}`, err);
    }
  }

  // REQ-MSG-11 / DEC-35: "Bình đã bắt đầu phiên học · 25/5" in the room's own chat.
  @OnEvent(ROOM_SESSION_STARTED, { promisify: true })
  async roomStarted(e: RoomSessionStarted) {
    try {
      await this.messages.createSystemMessage(
        e.channelId,
        e.startedBy,
        'focus_session_start',
        {
          session_id: String(e.sessionId),
          user_id: String(e.startedBy),
          cycle_config: e.cycleConfig,
        },
      );
    } catch (err) {
      this.logger.error(`session start line ${e.sessionId}`, err);
    }
  }

  // "Phiên học đã kết thúc · 1 giờ 40 phút". S-HOME-08 › Chốt khi làm code #4, #5: by who ended
  // it, else who started it; none for a deleted channel (nobody reads it).
  @OnEvent(ROOM_SESSION_ENDED, { promisify: true })
  async roomEnded(e: RoomSessionEnded) {
    const author = e.endedBy ?? e.startedBy;
    if (e.endReason === 'channel_deleted' || author === null) return;
    try {
      await this.messages.createSystemMessage(
        e.channelId,
        author,
        'focus_session_end',
        {
          session_id: String(e.sessionId),
          duration_minutes: Math.floor(
            (e.endedAt.getTime() - e.startedAt.getTime()) / 60_000,
          ),
          participant_count: e.participantCount,
          end_reason: e.endReason,
          ended_by: e.endedBy === null ? null : String(e.endedBy),
        },
      );
    } catch (err) {
      this.logger.error(`session end line ${e.sessionId}`, err);
    }
  }

  // REQ-ROLE-05 AC1. Awaited by the ban (emitAsync); their mention / reply items go too.
  @OnEvent(MEMBER_BANNED, { promisify: true })
  async banned({ serverId, userId, since, actorId }: MemberBanned) {
    try {
      const ids = await this.messages.deleteRecentOf(serverId, userId, since);
      for (const id of ids)
        await this.notifications.deleteBySource({ message_id: id });
      // CR-28 #45a / CN v1.9: deleting a reported message this way closes its reports too.
      const removed: MessagesRemoved = { actorId, serverId, messageIds: ids };
      if (ids.length) await this.emitter.emitAsync(MESSAGES_REMOVED, removed);
    } catch (err) {
      this.logger.error(`ban messages ${serverId}/${userId}`, err);
    }
  }
}

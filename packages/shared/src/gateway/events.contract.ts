import { z } from 'zod';
import { Call } from '../calls/call.contract.js';
import { UserSettings } from '../account/settings.contract.js';
import {
  InboxItem,
  NotificationDeleted,
  NotificationRead,
} from '../notifications/notification.contract.js';
import { CurrentUser } from '../auth/auth.contract.js';
import {
  Relationship,
  RelationshipRemove,
} from '../friends/relationship.contract.js';
import {
  ChannelPinsUpdateEvent,
  MessageAck,
  MessageCreateEvent,
  MessageDeleteBulkEvent,
  MessageDeleteEvent,
  MessageReactionEvent,
  MessageUpdateEvent,
  ReadState,
} from '../messages/message.contract.js';
import { TypingStart } from '../messages/typing.contract.js';
import {
  PresenceEvent,
  PresenceStatus,
} from '../presence/presence.contract.js';
import {
  ChannelDeleted,
  ChannelResponse,
  ChannelUpdateEvent,
} from '../servers/channel.contract.js';
import {
  ServerRoleDeleted,
  ServerRoleEvent,
} from '../servers/role.contract.js';
import {
  ServerMemberEvent,
  ServerMemberRemove,
} from '../servers/member.contract.js';
import { ServerBanEvent, ServerBanRemove } from '../servers/ban.contract.js';
import {
  ServerDeleted,
  ServerResponse,
  ServerSummary,
} from '../servers/server.contract.js';
import { SnowflakeId } from '../snowflake.js';
import {
  FocusSessionEnd,
  FocusSessionResponse,
  FocusSessionState,
} from '../study/room-session.contract.js';
import { SoloSessionResponse } from '../study/solo.contract.js';
import { StreakState } from '../study/stats.contract.js';
import { DmChannel } from '../dm/dm.contract.js';
import { Task, TaskDeleted, TaskUpdateEvent } from '../study/task.contract.js';
import { VoiceRoomMember, VoiceState } from '../voice/voice.contract.js';
import type { DispatchFrame } from './gateway.contract.js';

// SRS 5.4 READY. DMs and relationships are added by the area that owns them.
export const Ready = z.object({
  session_id: SnowflakeId,
  user: CurrentUser,
  servers: z.array(ServerSummary), // REQ-SRV-01: oldest joined first (S-HOME-02 rail order)
  preferred_status: PresenceStatus, // REQ-AUTH-05: my chosen status, Invisible included
  presences: z.array(PresenceEvent), // people whose presence I receive (AUTH-05 AC1), as they see now
  settings: UserSettings, // SRS 5.4: my settings (the app reads them cache-first)
  read_states: z.array(ReadState), // REQ-NOTIF-01: every channel I can view and every DM (P2-A4.2)
  relationships: z.array(Relationship), // REQ-FRIEND-04: friends, requests both ways, people I blocked
  private_channels: z.array(DmChannel), // REQ-DM-03: my DMs not closed on my side
  voice_states: z.array(VoiceRoomMember), // CR-28 #30: who is in the voice rooms I can view
  focus_sessions: z.array(FocusSessionState), // CR-28 #38: Room Sessions of those rooms, `me` mine
  backend_time: z.iso.datetime(), // SRS 7.3.6 step 1: clock offset for focus_sessions
});
export type Ready = z.infer<typeof Ready>;

// SRS 5.4 DISPATCH t → schema of d: an area adds its event with one line here, nowhere else.
export const DispatchEvents = {
  READY: Ready,
  RESUMED: z.object({}),
  USER_UPDATE: CurrentUser,
  USER_SETTINGS_UPDATE: UserSettings, // SRS 5.4: after every PATCH /users/@me/settings, to every session of the user
  // REQ-STUDY-01 / 11, CR-28 #38: to who can view the channel, each with their own `me`.
  FOCUS_SESSION_START: FocusSessionResponse,
  FOCUS_SESSION_UPDATE: FocusSessionResponse, // every action (last_action), phase change, and my `me` changing
  FOCUS_SESSION_END: FocusSessionEnd, // focused_seconds: the receiver's own; STREAK_UPDATE goes first
  SOLO_SESSION_UPDATE: SoloSessionResponse, // REQ-STUDY-10: every change, to every session of the user
  PRESENCE_UPDATE: PresenceEvent, // REQ-AUTH-05: to the people who receive this user's presence, activity filtered per receiver
  STREAK_UPDATE: StreakState, // REQ-STUDY-03: when the streak or today's minutes change, to every session of the user
  // REQ-STUDY-06: to who can view the channel while its Task Board is on.
  TASK_CREATE: Task,
  TASK_UPDATE: TaskUpdateEvent, // assignees and status too; updated_by for "… đã gỡ bạn"
  TASK_DELETE: TaskDeleted,
  SERVER_CREATE: ServerResponse, // REQ-SRV-01 / SRV-04: to every session of the creator, or of who joins
  SERVER_UPDATE: ServerSummary, // to the members
  SERVER_DELETE: ServerDeleted, // REQ-SRV-05 AC4: to the members (a restore sends SERVER_CREATE)
  SERVER_MEMBER_ADD: ServerMemberEvent, // REQ-SRV-04 AC1: to the members, the newcomer included
  SERVER_MEMBER_UPDATE: ServerMemberEvent, // REQ-ROLE-04 AC2 roles, REQ-ROLE-05 timeout, to the members
  SERVER_MEMBER_REMOVE: ServerMemberRemove, // leave / kick / ban, to the members; the removed user's copy has action + reason
  SERVER_BAN_ADD: ServerBanEvent, // REQ-ROLE-07: to the members with BAN_MEMBERS (S-SET-04 `bans`)
  SERVER_BAN_REMOVE: ServerBanRemove,
  SERVER_ROLE_CREATE: ServerRoleEvent, // REQ-ROLE-01: to the members
  SERVER_ROLE_UPDATE: ServerRoleEvent, // also one per role moved by a reorder
  SERVER_ROLE_DELETE: ServerRoleDeleted,
  // REQ-SRV-02: only to members who can view it. A DM (DM-03): to both when created, and to
  // whoever had it closed when a new message reopens it.
  CHANNEL_CREATE: z.union([ChannelResponse, DmChannel]),
  CHANNEL_UPDATE: ChannelUpdateEvent, // also when its overwrites or sync change (REQ-ROLE-03); updated_by: CR-28 #37
  CHANNEL_DELETE: ChannelDeleted,
  CHANNEL_PINS_UPDATE: ChannelPinsUpdateEvent, // REQ-MSG-10 AC1: to who can view the channel
  MESSAGE_CREATE: MessageCreateEvent, // REQ-MSG-01: to who can view the channel, nonce echoed (MSG-09)
  MESSAGE_UPDATE: MessageUpdateEvent, // REQ-MSG-05 AC1: to who can view the channel
  MESSAGE_DELETE: MessageDeleteEvent, // REQ-MSG-05 AC3
  MESSAGE_DELETE_BULK: MessageDeleteBulkEvent, // REQ-ROLE-05 AC1: to who can view the channel
  MESSAGE_REACTION_ADD: MessageReactionEvent, // REQ-MSG-05
  MESSAGE_REACTION_REMOVE: MessageReactionEvent,
  MESSAGE_ACK: MessageAck, // REQ-NOTIF-01: to every session of the user who acked
  RELATIONSHIP_ADD: Relationship, // REQ-FRIEND-01..03: to every session of the user whose list changed
  RELATIONSHIP_REMOVE: RelationshipRemove, // decline: only the decliner (FRIEND-02 AC3); block: as an unfriend for the blocked
  TYPING_START: TypingStart, // REQ-MSG-06: to sessions SUBSCRIBEd to the server that can view the channel, not the typer
  NOTIFICATION_CREATE: InboxItem, // REQ-NOTIF-05: to every session of the recipient, row ready to show
  NOTIFICATION_READ: NotificationRead, // REQ-NOTIF-05 AC2 / AC5: to every session of the user
  NOTIFICATION_DELETE: NotificationDeleted, // REQ-NOTIF-05: its source is gone (message, task, friend request)
  VOICE_STATE_UPDATE: VoiceState, // REQ-VC-01: to who can view the channel; the leaver's own copy has `reason`
  // REQ-DMVC-01, SRS 7.5.3: to every session of both sides. CREATE when it starts ringing (not
  // to a busy callee), UPDATE when answered, DELETE once over (final status + end_reason).
  CALL_CREATE: Call,
  CALL_UPDATE: Call,
  CALL_DELETE: Call,
} satisfies Record<string, z.ZodType>;

export type DispatchEventName = keyof typeof DispatchEvents;
export type DispatchPayload<T extends DispatchEventName> = z.infer<
  (typeof DispatchEvents)[T]
>;
export type DispatchEvent = {
  [T in DispatchEventName]: { t: T; s: number; d: DispatchPayload<T> };
}[DispatchEventName];

// null = event this build does not know yet (newer backend); throws on a bad payload.
export const parseDispatch = (frame: DispatchFrame): DispatchEvent | null => {
  if (!Object.hasOwn(DispatchEvents, frame.t)) return null;
  const t = frame.t as DispatchEventName;
  return {
    t,
    s: frame.s,
    d: DispatchEvents[t].parse(frame.d),
  } as DispatchEvent;
};

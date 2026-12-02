import type { CycleConfig, FocusSessionEndReason } from '@nezfocus/shared';

// REQ-MSG-11 / DEC-35: a Room Session started / ended, after its own events went out;
// messaging/messaging.listener.ts writes the line into the voice channel's chat.
export const ROOM_SESSION_STARTED = 'room-session.started';

export type RoomSessionStarted = {
  sessionId: bigint;
  channelId: bigint;
  startedBy: bigint;
  cycleConfig: CycleConfig;
};

export const ROOM_SESSION_ENDED = 'room-session.ended';

export type RoomSessionEnded = {
  sessionId: bigint;
  channelId: bigint;
  startedBy: bigint | null; // null: that account is gone
  startedAt: Date;
  endedAt: Date;
  endReason: FocusSessionEndReason;
  endedBy: bigint | null;
  participantCount: number; // different people who took part
};

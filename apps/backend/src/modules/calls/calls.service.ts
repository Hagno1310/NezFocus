import { Injectable, Logger } from '@nestjs/common';
import {
  CALL_MEDIA_SECONDS,
  CALL_RECONNECT_SECONDS,
  CALL_RING_SECONDS,
  CANNOT_MESSAGE_TEXT,
  ErrorCode,
  type Call,
  type CallEndReason,
  type CallStatus,
  type CallSystemData,
} from '@nezfocus/shared';
import { AppError } from '../../common/app-error.js';
import { Clock } from '../../common/clock.js';
import { isUniqueViolation } from '../../common/db-errors.js';
import { SnowflakeGenerator } from '../../common/snowflake.js';
import { DmAccessPolicy } from '../channels/dm-access-policy.js';
import { DmRepository } from '../channels/dm.repository.js';
import { EventPublisher } from '../gateway/event-publisher.js';
import { MessagesService } from '../messaging/messages.service.js';
import { NotificationService } from '../notifications/notification-service.js';
import { PushService } from '../notifications/push-service.js';
import { ServersRepository } from '../servers/servers.repository.js';
import { VoiceService } from '../voice/voice.service.js';
import { CallsRepository, type CallRecord } from './calls.repository.js';

// The 45 / 15 / 30 second checks (8.4.1, S-CALL-01); each finds nothing to do if the call moved on.
export abstract class CallScheduler {
  abstract ring(callId: bigint, at: Date): Promise<void>;
  abstract media(callId: bigint, at: Date): Promise<void>;
  abstract reconnect(callId: bigint, userId: bigint, at: Date): Promise<void>;
}

type Final = Exclude<CallStatus, 'ringing' | 'active'>;

const notFound = () => new AppError(ErrorCode.NotFound, 'Unknown call');
const later = (now: Date, seconds: number) =>
  new Date(now.getTime() + seconds * 1000);

export const toCallJson = (c: CallRecord): Call => ({
  id: c.id.toString(),
  channel_id: c.channelId.toString(),
  caller_id: c.initiatorId.toString(),
  callee_id: c.calleeId.toString(),
  has_video: c.hasVideo,
  status: c.status as CallStatus,
  end_reason: (c.endReason as CallEndReason | null) ?? null,
  started_at: c.startedAt.toISOString(),
  accepted_at: c.answeredAt?.toISOString() ?? null,
  ended_at: c.endedAt?.toISOString() ?? null,
});

// REQ-DMVC-01 / DMVC-03, SRS 7.5.3, 8.4.1: DM 1-1 calls.
@Injectable()
export class CallsService {
  private readonly logger = new Logger('Calls');

  constructor(
    private readonly repo: CallsRepository,
    private readonly dms: DmRepository,
    private readonly access: DmAccessPolicy,
    private readonly events: EventPublisher,
    private readonly messages: MessagesService,
    private readonly notifications: NotificationService,
    private readonly push: PushService,
    private readonly voice: VoiceService,
    private readonly servers: ServersRepository,
    private readonly scheduler: CallScheduler,
    private readonly clock: Clock,
    private readonly ids: SnowflakeGenerator,
  ) {}

  async create(
    userId: bigint,
    channelId: bigint,
    hasVideo: boolean,
  ): Promise<{ call: Call; created: boolean }> {
    const people = await this.dms.recipients(channelId);
    if (!people?.includes(userId)) throw notFound();
    const calleeId = people.find((id) => id !== userId);
    // AC5 (âm): blocked, or DM-02 not met → one 40303 whatever the reason.
    if (!calleeId || !(await this.access.canSend(userId, channelId)))
      throw new AppError(ErrorCode.CannotMessageUser, CANNOT_MESSAGE_TEXT);

    for (let attempt = 0; ; attempt++) {
      const ongoing = await this.repo.ongoing(channelId);
      if (ongoing)
        return { call: await this.join(userId, ongoing), created: false };
      try {
        return {
          call: await this.ring(userId, calleeId, channelId, hasVideo),
          created: true,
        };
      } catch (err) {
        // The other side called in the same instant: theirs wins, read it again.
        if (
          attempt > 0 ||
          !isUniqueViolation(err, 'uq_call_active_per_channel')
        )
          throw err;
      }
    }
  }

  // uq_call_active_per_channel: a call already going on in this DM.
  private async join(userId: bigint, call: CallRecord) {
    // Both called each other at once = answering (8.4.1, CR-25 #2).
    if (call.status === 'ringing' && call.calleeId === userId)
      return this.accept(userId, call.id);
    return toCallJson(call);
  }

  private async ring(
    callerId: bigint,
    calleeId: bigint,
    channelId: bigint,
    hasVideo: boolean,
  ) {
    const now = this.clock.now();
    const id = this.ids.next();
    const busy = await this.repo.isBusy(calleeId);
    const call = await this.repo.insert({
      id,
      channelId,
      initiatorId: callerId,
      calleeId,
      hasVideo,
      startedAt: now,
      livekitRoom: `call:${id}`,
      // AC4: missed at once, the callee never rings.
      ...(busy && { status: 'missed', endReason: 'busy', endedAt: now }),
    });
    if (busy) {
      await this.finished(call);
      return toCallJson(call);
    }
    await this.leaveRoom(callerId); // before the call token (VC-01); a busy call gets none
    const json = toCallJson(call);
    await this.events.toUser(callerId, 'CALL_CREATE', json);
    await this.events.toUser(calleeId, 'CALL_CREATE', json);
    await this.scheduler.ring(id, later(now, CALL_RING_SECONDS));
    // Decision #6 (CR-28 #49): always pushed; an app that has the call from the Gateway drops it.
    await this.push.send(calleeId, {
      type: 'call',
      call_id: id.toString(),
      caller_name: await this.name(callerId),
      has_video: hasVideo,
      ...(await this.roomName(calleeId)),
    });
    return json;
  }

  async accept(userId: bigint, callId: bigint): Promise<Call> {
    const now = this.clock.now();
    const call = await this.repo.transition(
      callId,
      userId,
      'callee',
      ['ringing'],
      {
        status: 'active',
        answeredAt: now,
        response: 'accepted',
      },
    );
    if (!call) throw notFound();
    await this.leaveRoom(userId); // before the call token (VC-01: one voice per account)
    const json = toCallJson(call);
    await this.toBoth(call, 'CALL_UPDATE', json);
    await this.push.send(call.calleeId, {
      type: 'call_cancel',
      call_id: callId.toString(),
    });
    await this.scheduler.media(callId, later(now, CALL_MEDIA_SECONDS));
    return json;
  }

  async decline(userId: bigint, callId: bigint): Promise<Call> {
    const call = await this.end(
      callId,
      userId,
      'callee',
      ['ringing'],
      'declined',
      'declined',
      'declined',
    );
    if (!call) throw notFound();
    return call;
  }

  // Caller cancelling a ringing call, or either side hanging up.
  async hangUp(userId: bigint, callId: bigint): Promise<Call> {
    const call =
      (await this.end(
        callId,
        userId,
        'caller',
        ['ringing'],
        'missed',
        'caller_cancelled',
        'missed',
      )) ??
      (await this.end(callId, userId, 'either', ['active'], 'ended', 'hangup'));
    if (!call) throw notFound();
    return call;
  }

  // DMVC-03 AC1: 45 s without an answer.
  async ringTimeout(callId: bigint) {
    await this.end(
      callId,
      null,
      'either',
      ['ringing'],
      'missed',
      'no_answer',
      'missed',
    );
  }

  // DMVC-01 AC6: answered, but not both in LiveKit after 15 s.
  async mediaTimeout(callId: bigint) {
    const people = await this.repo.participants(callId);
    if (people.length === 2 && people.every((p) => p.joinedAt)) return;
    await this.end(callId, null, 'either', ['active'], 'failed', 'failed');
  }

  // S-CALL-01 `reconnecting`: gone from LiveKit for 30 s → ended like a hang-up (call-dropped).
  async reconnectTimeout(callId: bigint, userId: bigint) {
    const me = (await this.repo.participants(callId)).find(
      (p) => p.userId === userId,
    );
    if (!me?.leftAt) return; // back meanwhile
    await this.end(callId, null, 'either', ['active'], 'ended', 'hangup');
  }

  // SRS 5.5 webhook of room call:<id>.
  async mediaChanged(callId: bigint, userId: bigint, joined: boolean) {
    const now = this.clock.now();
    if (!(await this.repo.media(callId, userId, joined, now))) return;
    if (!joined)
      await this.scheduler.reconnect(
        callId,
        userId,
        later(now, CALL_RECONNECT_SECONDS),
      );
  }

  // REQ-FRIEND-03 (CR-25 #3): a block ends the call between the two at once.
  async blocked(a: bigint, b: bigint) {
    const call = await this.repo.between(a, b);
    if (!call) return;
    await (call.status === 'active'
      ? this.end(call.id, null, 'either', ['active'], 'ended', 'blocked')
      : this.end(call.id, null, 'either', ['ringing'], 'missed', 'blocked'));
  }

  private async end(
    callId: bigint,
    userId: bigint | null,
    side: 'caller' | 'callee' | 'either',
    from: CallStatus[],
    status: Final,
    reason: CallEndReason,
    response?: 'declined' | 'missed',
  ) {
    const call = await this.repo.transition(callId, userId, side, from, {
      status,
      endReason: reason,
      endedAt: this.clock.now(),
      response,
    });
    if (!call) return null;
    await this.finished(call);
    return toCallJson(call);
  }

  // A final status: CALL_DELETE, the DM message, the inbox item, the callee's ringing stopped.
  private async finished(call: CallRecord) {
    const json = toCallJson(call);
    const reason = call.endReason as CallEndReason;
    try {
      if (reason === 'busy')
        await this.events.toUser(call.initiatorId, 'CALL_DELETE', json);
      else await this.toBoth(call, 'CALL_DELETE', json);
      if (call.answeredAt === null && reason !== 'busy')
        await this.push.send(call.calleeId, {
          type: 'call_cancel',
          call_id: json.id,
        });
      await this.messages.createSystemMessage(
        call.channelId,
        call.initiatorId,
        'call',
        this.systemData(call),
      );
      // DMVC-03: no answer, cancelled or busy; a decline (or a block) makes no item.
      if (call.status === 'missed' && reason !== 'blocked')
        await this.notifications.create(call.calleeId, 'missed_call', {
          actor_id: call.initiatorId.toString(),
          channel_id: call.channelId.toString(),
          call_id: json.id,
          has_video: call.hasVideo,
        });
    } catch (err) {
      // The status is already final: a failed side effect must not undo it.
      this.logger.error(`call ${call.id} ${call.status}`, err);
    }
  }

  private systemData(call: CallRecord): CallSystemData {
    const length =
      call.status === 'ended' && call.answeredAt && call.endedAt
        ? Math.floor(
            (call.endedAt.getTime() - call.answeredAt.getTime()) / 1000,
          )
        : null;
    return {
      call_id: call.id.toString(),
      caller_id: call.initiatorId.toString(),
      has_video: call.hasVideo,
      status: call.status as Final,
      end_reason: call.endReason as CallEndReason,
      duration_seconds: length,
    };
  }

  private async toBoth(
    call: CallRecord,
    t: 'CALL_UPDATE' | 'CALL_DELETE',
    d: Call,
  ) {
    await this.events.toUser(call.initiatorId, t, d);
    await this.events.toUser(call.calleeId, t, d);
  }

  // VC-01: calling or answering leaves the voice room, minutes kept like Stop (reason `call`).
  private async leaveRoom(userId: bigint) {
    await this.voice.disconnect(userId, 'any', 'call');
  }

  // REQ-NOTIF-02: "Nghe máy sẽ rời {phòng}" when the callee sits in a voice room.
  private async roomName(userId: bigint) {
    const seat = await this.voice.seatOf(userId);
    const room = seat && (await this.servers.findChannel(seat.channelId));
    return room?.name ? { leave_room_name: room.name } : {};
  }

  private async name(userId: bigint) {
    const u = await this.dms.user(userId);
    return u?.displayName ?? u?.username ?? '';
  }
}

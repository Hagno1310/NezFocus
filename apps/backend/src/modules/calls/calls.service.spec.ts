import { ErrorCode, type PushRequest } from '@nezfocus/shared';
import { describe, expect, it } from 'vitest';
import { fixedClock, type Clock } from '../../common/clock.js';
import { SnowflakeGenerator } from '../../common/snowflake.js';
import type { DmAccessPolicy } from '../channels/dm-access-policy.js';
import type { DmRepository } from '../channels/dm.repository.js';
import type { EventPublisher } from '../gateway/event-publisher.js';
import type { MessagesService } from '../messaging/messages.service.js';
import type { NotificationService } from '../notifications/notification-service.js';
import type { PushService } from '../notifications/push-service.js';
import type { ServersRepository } from '../servers/servers.repository.js';
import type { VoiceService } from '../voice/voice.service.js';
import type {
  CallParticipant,
  CallPatch,
  CallRecord,
  CallSide,
  CallsRepository,
  NewCall,
} from './calls.repository.js';
import { CallScheduler, CallsService } from './calls.service.js';

const AN = 1n;
const BINH = 2n;
const CHI = 3n;
const DM_AN_BINH = 50n;
const DM_CHI_BINH = 51n;
const DM_AN_CHI = 52n;
const ROOM = 70n;

// The repository's rules (one ongoing call per DM, moves only from `from`) in memory.
function memoryRepo() {
  const calls = new Map<bigint, CallRecord>();
  const people = new Map<bigint, CallParticipant[]>();
  const ongoing = (c: CallRecord) =>
    c.status === 'ringing' || c.status === 'active';
  return {
    calls,
    get: async (id: bigint) => calls.get(id),
    ongoing: async (ch: bigint) =>
      [...calls.values()].find((c) => c.channelId === ch && ongoing(c)),
    isBusy: async (u: bigint) =>
      [...calls.values()].some(
        (c) => ongoing(c) && (c.initiatorId === u || c.calleeId === u),
      ),
    between: async (a: bigint, b: bigint) =>
      [...calls.values()].find(
        (c) =>
          ongoing(c) &&
          [c.initiatorId, c.calleeId].sort().join() === [a, b].sort().join(),
      ),
    insert: async (n: NewCall) => {
      const row: CallRecord = {
        status: 'ringing',
        endReason: null,
        endedAt: null,
        answeredAt: null,
        ...n,
      };
      calls.set(n.id, row);
      people.set(n.id, [
        { userId: n.initiatorId, joinedAt: null, leftAt: null },
        { userId: n.calleeId, joinedAt: null, leftAt: null },
      ]);
      return row;
    },
    transition: async (
      id: bigint,
      user: bigint | null,
      side: CallSide,
      from: string[],
      patch: CallPatch,
    ) => {
      const c = calls.get(id);
      if (!c || !from.includes(c.status)) return undefined;
      if (user !== null) {
        const ok =
          side === 'caller'
            ? c.initiatorId === user
            : side === 'callee'
              ? c.calleeId === user
              : c.initiatorId === user || c.calleeId === user;
        if (!ok) return undefined;
      }
      const { response: _, ...fields } = patch;
      const next = { ...c, ...fields };
      calls.set(id, next);
      return next;
    },
    participants: async (id: bigint) => people.get(id) ?? [],
    media: async (id: bigint, u: bigint, joined: boolean, at: Date) => {
      if (calls.get(id)?.status !== 'active') return false;
      const p = people.get(id)?.find((x) => x.userId === u);
      if (!p) return false;
      if (joined) {
        p.joinedAt ??= at;
        p.leftAt = null;
      } else p.leftAt = at;
      return true;
    },
  };
}

function setup(opts: { blocked?: boolean; seat?: boolean } = {}) {
  const clock = fixedClock(new Date('2026-10-18T13:12:00.000Z'));
  const repo = memoryRepo();
  const events: [
    bigint,
    string,
    { id: string; status: string; end_reason: string | null },
  ][] = [];
  const pushes: [bigint, PushRequest][] = [];
  const messages: {
    channel: bigint;
    author: bigint;
    data: Record<string, unknown>;
  }[] = [];
  const items: [bigint, string, unknown][] = [];
  const left: bigint[] = [];
  const timers: [string, bigint, Date][] = [];
  const dms = new Map([
    [DM_AN_BINH, [AN, BINH]],
    [DM_CHI_BINH, [CHI, BINH]],
    [DM_AN_CHI, [AN, CHI]],
  ]);
  const names = new Map([
    [AN, 'An'],
    [BINH, 'Bình'],
    [CHI, 'Chi'],
  ]);
  const service = new CallsService(
    repo as unknown as CallsRepository,
    {
      recipients: async (ch: bigint) => dms.get(ch) ?? null,
      user: async (id: bigint) => ({
        displayName: names.get(id),
        username: 'x',
      }),
    } as unknown as DmRepository,
    { canSend: async () => !opts.blocked } as unknown as DmAccessPolicy,
    {
      toUser: async (to: bigint, t: string, d: never) =>
        void events.push([to, t, d]),
    } as unknown as EventPublisher,
    {
      createSystemMessage: async (
        channel: bigint,
        author: bigint,
        _: string,
        data: Record<string, unknown>,
      ) => void messages.push({ channel, author, data }),
    } as unknown as MessagesService,
    {
      create: async (to: bigint, type: string, data: unknown) =>
        void items.push([to, type, data]),
    } as unknown as NotificationService,
    {
      send: async (to: bigint, r: PushRequest) => void pushes.push([to, r]),
    } as PushService,
    {
      disconnect: async (u: bigint, _: unknown, reason: string) => {
        if (reason === 'call') left.push(u);
        return true;
      },
      seatOf: async (u: bigint) =>
        opts.seat && u === BINH ? { serverId: 1n, channelId: ROOM } : null,
    } as unknown as VoiceService,
    {
      findChannel: async (id: bigint) =>
        id === ROOM ? { id, name: 'Phòng học im lặng' } : undefined,
    } as unknown as ServersRepository,
    new (class extends CallScheduler {
      ring = async (id: bigint, at: Date) => void timers.push(['ring', id, at]);
      media = async (id: bigint, at: Date) =>
        void timers.push(['media', id, at]);
      reconnect = async (id: bigint, _: bigint, at: Date) =>
        void timers.push(['reconnect', id, at]);
    })(),
    clock as Clock,
    new SnowflakeGenerator(0),
  );
  const call = async (from = AN, dm = DM_AN_BINH, video = false) =>
    (await service.create(from, dm, video)).call;
  const sent = (to: bigint) =>
    events.filter((e) => e[0] === to).map((e) => e[1]);
  return {
    service,
    repo,
    clock,
    events,
    pushes,
    messages,
    items,
    left,
    timers,
    call,
    sent,
  };
}

const code = (p: Promise<unknown>) =>
  p.then(
    () => null,
    (e: { code?: number }) => e.code,
  );

describe('CallsService (REQ-DMVC-01, DMVC-03, SRS 8.4.1)', () => {
  it('AC1 / AC2: rings the callee by CALL_CREATE and a high-priority call push, 45 s timer', async () => {
    const t = setup();
    const c = await t.call(AN, DM_AN_BINH, true);
    expect(c).toMatchObject({
      status: 'ringing',
      caller_id: '1',
      callee_id: '2',
      has_video: true,
    });
    expect(t.sent(BINH)).toEqual(['CALL_CREATE']);
    expect(t.sent(AN)).toEqual(['CALL_CREATE']);
    expect(t.pushes).toEqual([
      [
        BINH,
        { type: 'call', call_id: c.id, caller_name: 'An', has_video: true },
      ],
    ]);
    expect(t.timers).toEqual([
      ['ring', BigInt(c.id), new Date('2026-10-18T13:12:45.000Z')],
    ]);
  });

  it('AC2: the push says which room answering leaves', async () => {
    const t = setup({ seat: true });
    await t.call();
    expect(t.pushes[0]?.[1]).toMatchObject({
      leave_room_name: 'Phòng học im lặng',
    });
  });

  it('AC5 (âm): blocked or DM-02 not met → 40303; not my DM → 40401', async () => {
    expect(await code(setup({ blocked: true }).call())).toBe(
      ErrorCode.CannotMessageUser,
    );
    expect(await code(setup().call(CHI, DM_AN_BINH))).toBe(ErrorCode.NotFound);
  });

  it('AC4 (âm): a busy callee → missed at once with busy; no CALL_CREATE or ringing for them, a message and missed_call', async () => {
    const t = setup();
    await t.call(CHI, DM_CHI_BINH); // Bình rings with Chi's call
    t.events.length = 0;
    t.pushes.length = 0;
    t.left.length = 0;
    const c = await t.call(AN, DM_AN_BINH);
    expect(c).toMatchObject({ status: 'missed', end_reason: 'busy' });
    expect(t.left).toEqual([]); // no call token: An keeps the room
    expect(t.sent(BINH)).toEqual([]);
    expect(t.sent(AN)).toEqual(['CALL_DELETE']);
    expect(t.pushes).toEqual([]);
    expect(t.messages.at(-1)).toMatchObject({
      channel: DM_AN_BINH,
      author: AN,
      data: { status: 'missed', end_reason: 'busy', duration_seconds: null },
    });
    expect(t.items).toEqual([
      [
        BINH,
        'missed_call',
        {
          actor_id: '1',
          channel_id: String(DM_AN_BINH),
          call_id: c.id,
          has_video: false,
        },
      ],
    ]);
  });

  it('busy also while calling out, and while in a call', async () => {
    const t = setup();
    await t.call(BINH, DM_CHI_BINH); // Bình calls Chi
    expect((await t.call(AN, DM_AN_BINH)).end_reason).toBe('busy');
    const u = setup();
    const first = await u.call(CHI, DM_CHI_BINH);
    await u.service.accept(BINH, BigInt(first.id));
    expect((await u.call(AN, DM_AN_BINH)).end_reason).toBe('busy');
  });

  it('calling each other at once in one DM = answering, nobody busy', async () => {
    const t = setup();
    const a = await t.call(AN, DM_AN_BINH);
    const b = await t.service.create(BINH, DM_AN_BINH, false);
    expect(b).toEqual({
      created: false,
      call: expect.objectContaining({ id: a.id, status: 'active' }),
    });
  });

  it('AC7 / DMVC-03 AC1: nobody answers in 45 s → missed, message for both sides, missed_call, ringing stopped', async () => {
    const t = setup();
    const c = await t.call();
    t.clock.advance(45);
    await t.service.ringTimeout(BigInt(c.id));
    expect(t.repo.calls.get(BigInt(c.id))).toMatchObject({
      status: 'missed',
      endReason: 'no_answer',
    });
    expect(t.sent(AN).at(-1)).toBe('CALL_DELETE');
    expect(t.sent(BINH).at(-1)).toBe('CALL_DELETE');
    expect(t.pushes.at(-1)).toEqual([
      BINH,
      { type: 'call_cancel', call_id: c.id },
    ]);
    expect(t.messages).toHaveLength(1);
    expect(t.messages[0]?.data).toMatchObject({
      caller_id: '1',
      has_video: false,
      status: 'missed',
    });
    expect(t.items.map((i) => i[1])).toEqual(['missed_call']);
  });

  it('a stale 45 s timer after an answer does nothing', async () => {
    const t = setup();
    const c = await t.call();
    await t.service.accept(BINH, BigInt(c.id));
    await t.service.ringTimeout(BigInt(c.id));
    expect(t.repo.calls.get(BigInt(c.id))?.status).toBe('active');
  });

  it('DMVC-03 AC2: B declines → declined for A at once, no missed_call', async () => {
    const t = setup();
    const c = await t.call();
    const d = await t.service.decline(BINH, BigInt(c.id));
    expect(d).toMatchObject({ status: 'declined', end_reason: 'declined' });
    expect(t.sent(AN).at(-1)).toBe('CALL_DELETE');
    expect(t.messages[0]?.data).toMatchObject({ status: 'declined' });
    expect(t.items).toEqual([]);
    expect(await code(t.service.decline(AN, BigInt(c.id)))).toBe(
      ErrorCode.NotFound,
    );
  });

  it('DMVC-03 AC3: the caller cancels → missed + missed_call + call_cancel', async () => {
    const t = setup();
    const c = await t.call();
    expect(await code(t.service.hangUp(CHI, BigInt(c.id)))).toBe(
      ErrorCode.NotFound,
    );
    const d = await t.service.hangUp(AN, BigInt(c.id));
    expect(d).toMatchObject({
      status: 'missed',
      end_reason: 'caller_cancelled',
    });
    expect(t.pushes.at(-1)).toEqual([
      BINH,
      { type: 'call_cancel', call_id: c.id },
    ]);
    expect(t.items.map((i) => i[1])).toEqual(['missed_call']);
  });

  it('accept: CALL_UPDATE to both, other devices stop ringing, 15 s media check; only the callee', async () => {
    const t = setup();
    const c = await t.call();
    expect(await code(t.service.accept(AN, BigInt(c.id)))).toBe(
      ErrorCode.NotFound,
    );
    t.clock.advance(5);
    const a = await t.service.accept(BINH, BigInt(c.id));
    expect(a).toMatchObject({
      status: 'active',
      accepted_at: '2026-10-18T13:12:05.000Z',
    });
    expect(t.sent(AN).at(-1)).toBe('CALL_UPDATE');
    expect(t.sent(BINH).at(-1)).toBe('CALL_UPDATE');
    expect(t.pushes.at(-1)).toEqual([
      BINH,
      { type: 'call_cancel', call_id: c.id },
    ]);
    expect(t.timers.at(-1)).toEqual([
      'media',
      BigInt(c.id),
      new Date('2026-10-18T13:12:20.000Z'),
    ]);
  });

  it('VC-01: calling and answering leave the voice room (reason call) first', async () => {
    const t = setup();
    const c = await t.call();
    expect(t.left).toEqual([AN]);
    await t.service.accept(BINH, BigInt(c.id));
    expect(t.left).toEqual([AN, BINH]);
  });

  it('AC6: answered but no media from both after 15 s → failed, no duration', async () => {
    const t = setup();
    const c = await t.call();
    await t.service.accept(BINH, BigInt(c.id));
    await t.service.mediaChanged(BigInt(c.id), AN, true);
    t.clock.advance(15);
    await t.service.mediaTimeout(BigInt(c.id));
    expect(t.repo.calls.get(BigInt(c.id))).toMatchObject({
      status: 'failed',
      endReason: 'failed',
    });
    expect(t.messages[0]?.data).toMatchObject({
      status: 'failed',
      duration_seconds: null,
    });
    expect(t.items).toEqual([]);
  });

  it('both in LiveKit within 15 s: the call goes on; hang up → ended with its length', async () => {
    const t = setup();
    const c = await t.call();
    await t.service.accept(BINH, BigInt(c.id));
    await t.service.mediaChanged(BigInt(c.id), AN, true);
    await t.service.mediaChanged(BigInt(c.id), BINH, true);
    await t.service.mediaTimeout(BigInt(c.id));
    expect(t.repo.calls.get(BigInt(c.id))?.status).toBe('active');
    t.clock.advance(195);
    const e = await t.service.hangUp(BINH, BigInt(c.id));
    expect(e).toMatchObject({ status: 'ended', end_reason: 'hangup' });
    expect(t.messages[0]?.data).toMatchObject({
      status: 'ended',
      duration_seconds: 195,
    });
    expect(t.pushes.filter((p) => p[1].type === 'call_cancel')).toHaveLength(1); // the accept one
  });

  it('call-dropped: gone from LiveKit 30 s → ended; back in time → goes on', async () => {
    const t = setup();
    const c = await t.call();
    const id = BigInt(c.id);
    await t.service.accept(BINH, id);
    await t.service.mediaChanged(id, AN, true);
    await t.service.mediaChanged(id, BINH, true);
    await t.service.mediaChanged(id, AN, false);
    expect(t.timers.at(-1)?.[0]).toBe('reconnect');
    await t.service.mediaChanged(id, AN, true);
    await t.service.reconnectTimeout(id, AN);
    expect(t.repo.calls.get(id)?.status).toBe('active');
    await t.service.mediaChanged(id, AN, false);
    t.clock.advance(30);
    await t.service.reconnectTimeout(id, AN);
    expect(t.repo.calls.get(id)).toMatchObject({
      status: 'ended',
      endReason: 'hangup',
    });
  });

  it('FRIEND-03: a block ends an active call on both sides; a ringing one is missed without an item', async () => {
    const t = setup();
    const c = await t.call();
    await t.service.accept(BINH, BigInt(c.id));
    await t.service.blocked(BINH, AN);
    expect(t.repo.calls.get(BigInt(c.id))).toMatchObject({
      status: 'ended',
      endReason: 'blocked',
    });
    expect(t.sent(AN).at(-1)).toBe('CALL_DELETE');
    expect(t.sent(BINH).at(-1)).toBe('CALL_DELETE');
    const u = setup();
    const r = await u.call();
    await u.service.blocked(AN, BINH);
    expect(u.repo.calls.get(BigInt(r.id))).toMatchObject({
      status: 'missed',
      endReason: 'blocked',
    });
    expect(u.items).toEqual([]);
  });
});

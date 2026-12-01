import type { Call, DispatchEvent } from '@nezfocus/shared';
import { describe, expect, it } from 'vitest';
import { createFakeVoiceClient } from '../../data/voice/FakeVoiceClient';
import {
  createCallSession,
  createCallStore,
  type CallRepository,
} from './callSession';

const ME = '1';
const BINH = { id: '2', name: 'Bình', avatar: null };
const base: Call = {
  id: '9',
  channel_id: '5',
  caller_id: ME,
  callee_id: BINH.id,
  has_video: false,
  status: 'ringing',
  end_reason: null,
  started_at: '2026-10-18T13:12:00.000Z',
  accepted_at: null,
  ended_at: null,
};
const event = (
  t: 'CALL_CREATE' | 'CALL_UPDATE' | 'CALL_DELETE',
  d: Partial<Call>,
) => ({ t, s: 1, d: { ...base, ...d } }) as DispatchEvent;

function setup(opts: { createFails?: boolean; acceptFails?: boolean } = {}) {
  const store = createCallStore();
  const client = createFakeVoiceClient();
  const calls: string[] = [];
  const timers: { fn: () => void; ms: number; live: boolean }[] = [];
  const repo: CallRepository = {
    create: async (channel, video) => {
      calls.push(`create ${channel} ${video}`);
      if (opts.createFails) throw new Error('offline');
      return { ...base, has_video: video };
    },
    accept: async (id) => {
      calls.push(`accept ${id}`);
      if (opts.acceptFails) throw new Error('gone');
      return {
        ...base,
        id,
        caller_id: BINH.id,
        callee_id: ME,
        status: 'active',
        accepted_at: base.started_at,
      };
    },
    decline: async (id) => {
      calls.push(`decline ${id}`);
      return { ...base, id, status: 'declined', end_reason: 'declined' };
    },
    end: async (id) => {
      calls.push(`end ${id}`);
      const c = store.getState().call!;
      return c.status === 'ringing'
        ? { ...c, status: 'missed', end_reason: 'caller_cancelled' }
        : {
            ...c,
            status: 'ended',
            end_reason: 'hangup',
            ended_at: '2026-10-18T13:20:41.000Z',
          };
    },
  };
  const elsewhere: string[] = [];
  const session = createCallSession({
    repo,
    me: () => ME,
    peerOf: async (call) => (call.caller_id === BINH.id ? BINH : null),
    onAnsweredElsewhere: () => elsewhere.push('toast'),
    client,
    token: async (id) => ({ token: `call-${id}`, url: 'ws://lk' }),
    store,
    after: (ms, fn) => {
      const t = { fn, ms, live: true };
      timers.push(t);
      return () => {
        t.live = false;
      };
    },
  });
  const fire = (ms: number) =>
    timers.filter((t) => t.live && t.ms === ms).forEach((t) => t.fn());
  const settle = () => new Promise((r) => setTimeout(r, 0));
  return { store, client, calls, session, fire, settle, timers, elsewhere };
}

describe('call session (REQ-DMVC-01, S-CALL-01)', () => {
  it('starts ringing; a video call has my camera on, the speaker on', async () => {
    const t = setup();
    expect(await t.session.start('5', BINH, true)).toBe('started');
    expect(t.calls).toEqual(['create 5 true']);
    expect(t.store.getState()).toMatchObject({
      call: { status: 'ringing', has_video: true },
      peer: BINH,
      mic: true,
      speaker: true,
      local: { camera: true, link: 'idle' },
    });
  });

  it('an audio call starts on the earpiece, camera off', async () => {
    const t = setup();
    await t.session.start('5', BINH, false);
    expect(t.store.getState()).toMatchObject({
      speaker: false,
      local: { camera: false },
    });
  });

  it('a failed start leaves nothing behind', async () => {
    const t = setup({ createFails: true });
    expect(await t.session.start('5', BINH, false)).toBe('failed');
    expect(t.store.getState().call).toBeNull();
  });

  it('AC3: answered (CALL_UPDATE active) → token for call:<id>, LiveKit, mic on, connected', async () => {
    const t = setup();
    await t.session.start('5', BINH, true);
    t.session.apply(
      event('CALL_UPDATE', {
        status: 'active',
        accepted_at: base.started_at,
        has_video: true,
      }),
    );
    await t.settle();
    expect(t.client.state.log).toEqual([
      'connect call-9',
      'speaker true',
      'mic true',
      'camera true',
    ]);
    expect(t.store.getState().local.link).toBe('connected');
  });

  it('ignores events of another call', async () => {
    const t = setup();
    await t.session.start('5', BINH, false);
    t.session.apply(event('CALL_DELETE', { id: '77', status: 'declined' }));
    expect(t.store.getState().call?.status).toBe('ringing');
  });

  it('DMVC-03 AC2: CALL_DELETE declined → the end state stays until closed', async () => {
    const t = setup();
    await t.session.start('5', BINH, false);
    t.session.apply(
      event('CALL_DELETE', { status: 'declined', end_reason: 'declined' }),
    );
    await t.settle();
    expect(t.store.getState().call?.status).toBe('declined');
    t.session.close();
    expect(t.store.getState().call).toBeNull();
  });

  it('Hủy while ringing → POST end, missed caller_cancelled', async () => {
    const t = setup();
    await t.session.start('5', BINH, false);
    await t.session.end();
    expect(t.calls).toContain('end 9');
    expect(t.store.getState().call?.end_reason).toBe('caller_cancelled');
  });

  it('hang up: leaves LiveKit, ended', async () => {
    const t = setup();
    await t.session.start('5', BINH, false);
    t.session.apply(
      event('CALL_UPDATE', { status: 'active', accepted_at: base.started_at }),
    );
    await t.settle();
    await t.session.end();
    expect(t.store.getState().call?.status).toBe('ended');
    expect(t.client.state.room).toBeNull();
  });

  it('reconnecting 30 s → I end it, call-dropped; back in time → nothing', async () => {
    const t = setup();
    await t.session.start('5', BINH, false);
    t.session.apply(
      event('CALL_UPDATE', { status: 'active', accepted_at: base.started_at }),
    );
    await t.settle();
    t.client.emit({ type: 'link', state: 'reconnecting' });
    expect(t.store.getState().local.link).toBe('reconnecting');
    t.client.emit({ type: 'link', state: 'connected' });
    t.fire(30_000);
    expect(t.calls).not.toContain('end 9');
    t.client.emit({ type: 'link', state: 'reconnecting' });
    t.fire(30_000);
    await t.settle();
    expect(t.calls).toContain('end 9');
    expect(t.store.getState()).toMatchObject({
      call: { status: 'ended' },
      local: { dropped: true },
    });
  });

  it('the peer speaking lights the speaking-ring', async () => {
    const t = setup();
    await t.session.start('5', BINH, false);
    t.client.emit({ type: 'speakers', userIds: ['2'] });
    expect(t.store.getState().speaking).toBe(true);
    t.client.emit({ type: 'speakers', userIds: [ME] });
    expect(t.store.getState().speaking).toBe(false);
  });

  it('mic, speaker and camera toggle any time (CR-06)', async () => {
    const t = setup();
    await t.session.start('5', BINH, false);
    t.session.apply(
      event('CALL_UPDATE', { status: 'active', accepted_at: base.started_at }),
    );
    await t.settle();
    await t.session.setMic(false);
    await t.session.setCamera(true);
    await t.session.setSpeaker(true);
    expect(t.store.getState()).toMatchObject({
      mic: false,
      speaker: true,
      local: { camera: true },
    });
    expect(t.client.state.log.slice(-3)).toEqual([
      'mic false',
      'camera true',
      'speaker true',
    ]);
  });
});

describe('incoming call (REQ-DMVC-01 AC1 / AC4, DMVC-03, S-CALL-02)', () => {
  const incoming: Partial<Call> = {
    id: '20',
    caller_id: BINH.id,
    callee_id: ME,
  };

  it('AC1: CALL_CREATE to me → S-CALL-02 shown, ringing, the caller as peer', async () => {
    const t = setup();
    t.session.apply(event('CALL_CREATE', { ...incoming, has_video: true }));
    await t.settle();
    expect(t.store.getState()).toMatchObject({
      call: { id: '20', status: 'ringing' },
      peer: BINH,
      shown: true,
      speaker: true,
      local: { incoming: true, camera: true },
    });
  });

  it('my own CALL_CREATE (calling out) is not an incoming call', async () => {
    const t = setup();
    t.session.apply(event('CALL_CREATE', { id: '20' }));
    await t.settle();
    expect(t.store.getState().call).toBeNull();
  });

  it('AC4: a second call while one rings → nothing on this phone', async () => {
    const t = setup();
    t.session.apply(event('CALL_CREATE', incoming));
    await t.settle();
    t.session.apply(event('CALL_CREATE', { ...incoming, id: '21' }));
    await t.settle();
    expect(t.store.getState().call?.id).toBe('20');
  });

  it('Nghe → accept, active → LiveKit (connecting → connected)', async () => {
    const t = setup();
    t.session.apply(event('CALL_CREATE', incoming));
    await t.settle();
    await t.session.accept();
    await t.settle();
    expect(t.calls).toContain('accept 20');
    expect(t.client.state.log[0]).toBe('connect call-20');
    expect(t.store.getState().local.link).toBe('connected');
  });

  it('the CALL_UPDATE of my own answer, before the reply, is not "elsewhere"', async () => {
    const t = setup();
    t.session.apply(event('CALL_CREATE', incoming));
    await t.settle();
    const answering = t.session.accept();
    t.session.apply(
      event('CALL_UPDATE', {
        ...incoming,
        status: 'active',
        accepted_at: base.started_at,
      }),
    );
    await answering;
    expect(t.elsewhere).toEqual([]);
    expect(t.store.getState().call?.status).toBe('active');
  });

  it('answered on another device → closes with the Toast', async () => {
    const t = setup();
    t.session.apply(event('CALL_CREATE', incoming));
    await t.settle();
    t.session.apply(
      event('CALL_UPDATE', {
        ...incoming,
        status: 'active',
        accepted_at: base.started_at,
      }),
    );
    expect(t.elsewhere).toEqual(['toast']);
    expect(t.store.getState().call).toBeNull();
  });

  it('DMVC-03: Từ chối → POST decline, the screen closes', async () => {
    const t = setup();
    t.session.apply(event('CALL_CREATE', incoming));
    await t.settle();
    await t.session.decline();
    expect(t.calls).toContain('decline 20');
    expect(t.store.getState().call).toBeNull();
  });

  it('accept fails (the caller just hung up) → closes', async () => {
    const t = setup({ acceptFails: true });
    t.session.apply(event('CALL_CREATE', incoming));
    await t.settle();
    await t.session.accept();
    expect(t.store.getState().call).toBeNull();
  });

  it('caller cancels → CALL_DELETE missed: the store keeps it for the view to close', async () => {
    const t = setup();
    t.session.apply(event('CALL_CREATE', incoming));
    await t.settle();
    t.session.apply(
      event('CALL_DELETE', {
        ...incoming,
        status: 'missed',
        end_reason: 'caller_cancelled',
      }),
    );
    expect(t.store.getState().call?.status).toBe('missed');
  });

  it('an unknown caller (no DM loaded) rings nothing', async () => {
    const t = setup();
    t.session.apply(event('CALL_CREATE', { ...incoming, caller_id: '99' }));
    await t.settle();
    expect(t.store.getState().call).toBeNull();
  });

  it('AC2: "Nghe" on the notification → accept by id, S-CALL-01 connecting → connected', async () => {
    const t = setup();
    await t.session.answerPushed('20');
    await t.settle();
    expect(t.calls).toContain('accept 20');
    expect(t.store.getState()).toMatchObject({
      call: { id: '20', status: 'active' },
      peer: BINH,
      shown: true,
      local: { incoming: true, answering: true, link: 'connected' },
    });
  });

  it('"Nghe" too late (the caller hung up) → nothing on screen', async () => {
    const t = setup({ acceptFails: true });
    await t.session.answerPushed('20');
    expect(t.store.getState().call).toBeNull();
  });

  it('"Nghe" on the notification for the call the Gateway already rang → accepts that one', async () => {
    const t = setup();
    t.session.apply(event('CALL_CREATE', incoming));
    await t.settle();
    await t.session.answerPushed('20');
    await t.settle();
    expect(t.calls.filter((c) => c === 'accept 20')).toHaveLength(1);
    expect(t.store.getState().local.link).toBe('connected');
  });
});

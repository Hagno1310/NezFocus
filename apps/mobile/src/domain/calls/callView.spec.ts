import type { Call } from '@nezfocus/shared';
import { describe, expect, it } from 'vitest';
import { callClock, callView, type CallLocal } from './callView';

const ME = '1';
const BINH = '2';
const T0 = '2026-10-18T13:12:00.000Z';
const at = (s: number) => new Date(Date.parse(T0) + s * 1000);
const call = (over: Partial<Call> = {}): Call => ({
  id: '9',
  channel_id: '5',
  caller_id: ME,
  callee_id: BINH,
  has_video: false,
  status: 'ringing',
  end_reason: null,
  started_at: T0,
  accepted_at: null,
  ended_at: null,
  ...over,
});
const local = (over: Partial<CallLocal> = {}): CallLocal => ({
  link: 'idle',
  camera: false,
  dropped: false,
  ...over,
});
const view = (c: Call, l: Partial<CallLocal> = {}, now = at(0)) =>
  callView(c, local(l), now);

describe('S-CALL-01 states (REQ-DMVC-01 / 03, spec 09)', () => {
  it('calling: "Đang gọi…", Mic · Loa ngoài · Hủy', () => {
    const v = view(call());
    expect(v.state).toBe('calling');
    expect(v.status).toEqual({ text: 'calling' });
    expect(v.controls).toEqual(['mic', 'speaker', 'cancel']);
    expect(v.top).toEqual({ minimize: true, chat: true });
  });

  it('calling-video: "Đang gọi video…", camera on; Đổi camera is not in the row (chốt 01/12)', () => {
    const v = view(call({ has_video: true }), { camera: true });
    expect(v.state).toBe('calling-video');
    expect(v.status).toEqual({ text: 'callingVideo' });
    expect(v.controls).toEqual(['mic', 'speaker', 'camera', 'cancel']);
  });

  it('connecting: answered, media not up yet; Camera shown (chốt 30/11)', () => {
    const v = view(call({ status: 'active', accepted_at: T0 }));
    expect(v.state).toBe('connecting');
    expect(v.status).toEqual({ text: 'connecting' });
    expect(v.controls).toEqual(['mic', 'speaker', 'camera', 'end']);
  });

  it('in-call: the clock counts from accepted_at; my camera on keeps four buttons', () => {
    const c = call({ status: 'active', accepted_at: T0 });
    const v = view(c, { link: 'connected' }, at(192));
    expect(v.state).toBe('in-call');
    expect(v.status).toEqual({ clock: '03:12' });
    expect(v.controls).toEqual(['mic', 'speaker', 'camera', 'end']);
    expect(view(c, { link: 'connected', camera: true }).controls).toEqual([
      'mic',
      'speaker',
      'camera',
      'end',
    ]);
  });

  it('reconnecting: "Đang kết nối lại…", buttons still there', () => {
    const v = view(call({ status: 'active', accepted_at: T0 }), {
      link: 'reconnecting',
    });
    expect(v.state).toBe('reconnecting');
    expect(v.status).toEqual({ text: 'reconnecting' });
    expect(v.controls).toContain('end');
  });

  it.each([
    [
      { status: 'declined', end_reason: 'declined' },
      'declined',
      { text: 'declined' },
    ],
    [{ status: 'missed', end_reason: 'busy' }, 'busy', { text: 'busy' }],
    [
      { status: 'missed', end_reason: 'no_answer' },
      'no-answer',
      { text: 'noAnswer' },
    ],
    [
      { status: 'failed', end_reason: 'failed' },
      'connect-failed',
      { text: 'connectFailed' },
    ],
  ] as const)(
    '%o → %s with Đóng / Gọi lại, 💬 but no ⌄',
    (over, state, status) => {
      const v = view(call({ ...over, ended_at: T0 }));
      expect(v.state).toBe(state);
      expect(v.status).toEqual(status);
      expect(v.controls).toEqual(['close', 'callBack']);
      expect(v.top).toEqual({ minimize: false, chat: true });
    },
  );

  it('ended: "Cuộc gọi đã kết thúc · 03:15", no top row, no buttons, closes itself', () => {
    const v = view(
      call({
        status: 'ended',
        end_reason: 'hangup',
        accepted_at: T0,
        ended_at: at(195).toISOString(),
      }),
    );
    expect(v.state).toBe('ended');
    expect(v.status).toEqual({ text: 'ended', clock: '03:15' });
    expect(v.controls).toEqual([]);
    expect(v.top).toEqual({ minimize: false, chat: false });
    expect(v.autoClose).toBe(true);
  });

  it('call-dropped: I lost the network 30 s → "Mất kết nối · 08:41" with Đóng / Gọi lại', () => {
    const v = view(
      call({
        status: 'ended',
        end_reason: 'hangup',
        accepted_at: T0,
        ended_at: at(521).toISOString(),
      }),
      { dropped: true },
    );
    expect(v.state).toBe('call-dropped');
    expect(v.status).toEqual({ text: 'dropped', clock: '08:41' });
    expect(v.controls).toEqual(['close', 'callBack']);
  });

  it('blocked mid-call reads as a plain end on the blocked side (FRIEND-03)', () => {
    const v = view(
      call({
        status: 'ended',
        end_reason: 'blocked',
        accepted_at: T0,
        ended_at: at(60).toISOString(),
      }),
    );
    expect(v.state).toBe('ended');
  });

  it('I cancelled: nothing to show, the screen just closes', () => {
    expect(
      view(call({ status: 'missed', end_reason: 'caller_cancelled' })).state,
    ).toBe('closed');
  });

  it('the callee answering in-app sees connecting, never calling', () => {
    const c = call({
      caller_id: BINH,
      callee_id: ME,
      status: 'active',
      accepted_at: T0,
    });
    expect(view(c).state).toBe('connecting');
  });
});

describe('callClock (spec 09 › Thời gian)', () => {
  it.each([
    [0, '00:00'],
    [195, '03:15'],
    [3735, '1:02:15'],
  ])('%i s → %s', (s, text) => expect(callClock(s)).toBe(text));
});

describe('S-CALL-02 incoming (REQ-DMVC-01 AC1, DMVC-03)', () => {
  it('foreground: "Cuộc gọi thoại đến", Từ chối · Nghe, no top row', () => {
    const v = view(call(), { incoming: true });
    expect(v).toMatchObject({
      state: 'incoming',
      status: { text: 'incomingVoice' },
      controls: ['decline', 'accept'],
      top: { minimize: false, chat: false },
      autoClose: false,
    });
  });

  it('video: "Cuộc gọi video đến"', () => {
    const v = view(call({ has_video: true }), { incoming: true });
    expect(v.state).toBe('incoming-video');
    expect(v.status).toEqual({ text: 'incomingVideo' });
  });

  it.each([
    ['caller_cancelled', 'missed'],
    ['no_answer', 'missed'],
    ['declined', 'declined'],
  ] as const)(
    '%s → the screen closes (no end screen for me)',
    (reason, status) => {
      const v = view(call({ status, end_reason: reason }), { incoming: true });
      expect(v.state).toBe('closed');
    },
  );

  it('answered: the same S-CALL-01 states as the caller', () => {
    const v = view(call({ status: 'active', accepted_at: T0 }), {
      incoming: true,
    });
    expect(v.state).toBe('connecting');
  });

  it('Nghe pressed, the server not active yet: connecting at once, not the ringing screen (AC8)', () => {
    const v = view(call(), { incoming: true, answering: true });
    expect(v.state).toBe('connecting');
    expect(v.controls).toEqual(['mic', 'speaker', 'camera', 'end']);
  });
});

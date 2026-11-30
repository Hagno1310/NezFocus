import { describe, expect, it } from 'vitest';
import { parseDispatch } from '../gateway/events.contract.js';
import { MessageResponse } from '../messages/message.contract.js';
import { NotificationData } from '../notifications/notification.contract.js';
import { PushRequest } from '../notifications/push.contract.js';
import {
  Call,
  CallSystemData,
  CreateCallRequest,
  callDuration,
} from './call.contract.js';
import { callLine, type CallLine } from './call-text.js';

const AN = '100';
const BINH = '200';
const ended = (over: Partial<CallSystemData> = {}): CallSystemData => ({
  call_id: '9',
  caller_id: AN,
  has_video: false,
  status: 'missed',
  end_reason: 'no_answer',
  duration_seconds: null,
  ...over,
});
const text = (l: CallLine) =>
  `${l.caller} ${l.rest}${l.callBack ? ` · ${l.callBack}` : ''}`;

describe('call system message wording (REQ-MSG-11, C-10, S-CALL-01/02)', () => {
  const vi = (d: CallSystemData, viewer: string, name = 'Bình') =>
    callLine(d, viewer, name, 'vi');

  it.each([
    ['no-answer', { status: 'missed', end_reason: 'no_answer' }],
    ['busy', { status: 'missed', end_reason: 'busy' }],
    ['caller-cancelled', { status: 'missed', end_reason: 'caller_cancelled' }],
  ] as const)('%s: a missed call, worded by who reads it', (_, over) => {
    const caller = vi(ended(over), AN, 'An');
    expect(text(caller)).toBe('Bạn đã gọi · Cuộc gọi nhỡ · Gọi lại');
    expect(caller.icon).toBe('phone-missed');
    expect(text(vi(ended(over), BINH, 'An'))).toBe(
      'An đã gọi · Cuộc gọi nhỡ · Gọi lại',
    );
  });

  it('declined: "Cuộc gọi bị từ chối" on both sides', () => {
    const d = ended({ status: 'declined', end_reason: 'declined' });
    expect(text(vi(d, AN, 'An'))).toBe(
      'Bạn đã gọi · Cuộc gọi bị từ chối · Gọi lại',
    );
    expect(text(vi(d, BINH, 'An'))).toBe(
      'An đã gọi · Cuộc gọi bị từ chối · Gọi lại',
    );
    expect(vi(d, AN).icon).toBe('phone-off');
  });

  it('connect-failed: "Không kết nối được", no duration', () => {
    const d = ended({
      status: 'failed',
      end_reason: 'failed',
      duration_seconds: 20,
    });
    expect(text(vi(d, AN, 'An'))).toBe(
      'Bạn đã gọi · Không kết nối được · Gọi lại',
    );
    expect(vi(d, AN).icon).toBe('phone-off');
  });

  it('ended: the duration, no "Gọi lại"; icon by the type at the start', () => {
    const d = ended({
      status: 'ended',
      end_reason: 'hangup',
      duration_seconds: 195,
    });
    expect(text(vi(d, AN, 'An'))).toBe('Bạn đã gọi · 3 phút');
    expect(text(vi(d, BINH, 'An'))).toBe('An đã gọi · 3 phút');
    expect(vi(d, AN).icon).toBe('phone');
    const video = vi(
      { ...d, has_video: true, duration_seconds: 720 },
      BINH,
      'Bình',
    );
    expect(text(video)).toBe('Bình đã gọi video · 12 phút');
    expect(video.icon).toBe('video');
  });

  it('a video call keeps "gọi video" when missed', () => {
    expect(text(vi(ended({ has_video: true }), BINH, 'An'))).toBe(
      'An đã gọi video · Cuộc gọi nhỡ · Gọi lại',
    );
  });

  it('call-dropped and blocked end like a hang-up: the duration', () => {
    expect(
      text(
        vi(
          ended({
            status: 'ended',
            end_reason: 'blocked',
            duration_seconds: 521,
          }),
          AN,
        ),
      ),
    ).toBe('Bạn đã gọi · 8 phút');
  });

  it.each([
    [0, 'dưới 1 phút'],
    [59, 'dưới 1 phút'],
    [60, '1 phút'],
    [3599, '59 phút'],
    [3600, '1 giờ'],
    [3720, '1 giờ 2 phút'],
  ])('duration %i s reads "%s"', (s, words) => {
    expect(callDuration(s, 'vi')).toBe(words);
  });

  it('the DMRow line (C-32)', () => {
    expect(vi(ended(), BINH).row).toBe('Cuộc gọi nhỡ');
    expect(
      vi(ended({ status: 'declined', end_reason: 'declined' }), AN).row,
    ).toBe('Cuộc gọi bị từ chối');
    expect(vi(ended({ status: 'failed', end_reason: 'failed' }), AN).row).toBe(
      'Không kết nối được',
    );
    const done = ended({
      status: 'ended',
      end_reason: 'hangup',
      duration_seconds: 720,
    });
    expect(vi(done, AN).row).toBe('Cuộc gọi · 12 phút');
    expect(
      vi({ ...done, has_video: true, duration_seconds: 1500 }, AN).row,
    ).toBe('Cuộc gọi video · 25 phút');
  });

  it('English', () => {
    expect(text(callLine(ended(), BINH, 'An', 'en'))).toBe(
      'An called · Missed call · Call back',
    );
    expect(
      text(
        callLine(
          ended({
            status: 'ended',
            end_reason: 'hangup',
            duration_seconds: 30,
          }),
          AN,
          'An',
          'en',
        ),
      ),
    ).toBe('You called · under 1 minute');
  });
});

describe('call contract (SRS 5.3 Call, 5.4, 8.4.1)', () => {
  const call = {
    id: '9',
    channel_id: '5',
    caller_id: AN,
    callee_id: BINH,
    has_video: true,
    status: 'ringing',
    end_reason: null,
    started_at: '2026-10-18T13:12:00.000Z',
    accepted_at: null,
    ended_at: null,
  };

  it('starts audio unless asked for video', () => {
    expect(CreateCallRequest.parse({})).toEqual({ has_video: false });
  });

  it('CALL_CREATE / CALL_UPDATE / CALL_DELETE carry the call', () => {
    for (const t of ['CALL_CREATE', 'CALL_UPDATE', 'CALL_DELETE'] as const)
      expect(parseDispatch({ op: 0, t, s: 1, d: call })?.d).toEqual(call);
    expect(() => Call.parse({ ...call, status: 'busy' })).toThrow();
  });

  it('a call message carries its system_data', () => {
    const m = MessageResponse.parse({
      id: '1',
      channel_id: '5',
      author: { id: AN, username: 'an', display_name: 'An', avatar: null },
      content: '',
      nonce: null,
      mention_user_ids: [],
      mention_role_ids: [],
      mention_everyone: false,
      reply_to_id: null,
      edited_at: null,
      pinned_at: null,
      created_at: '2026-10-18T13:12:45.000Z',
      type: 'call',
      system_data: ended(),
    });
    expect(m.type === 'call' && m.system_data.end_reason).toBe('no_answer');
  });

  it('the push of a call and the missed_call item', () => {
    const push: PushRequest = {
      type: 'call',
      call_id: '9',
      caller_name: 'Chi',
      has_video: false,
      leave_room_name: 'Phòng học im lặng',
    };
    expect(push.type).toBe('call');
    expect(
      NotificationData.missed_call.parse({
        actor_id: AN,
        channel_id: '5',
        call_id: '9',
        has_video: false,
      }),
    ).toBeTruthy();
    expect(() =>
      NotificationData.missed_call.parse({ actor_id: AN }),
    ).toThrow();
  });
});

describe('call push payload (SRS 5.6)', () => {
  it('says the type of call as a string, like every FCM data value', async () => {
    const { PushPayload } = await import('../notifications/push.contract.js');
    const p = PushPayload.parse({
      type: 'call',
      id: '9',
      channel_id: '5',
      has_video: '1',
      title: 'Chi · Cuộc gọi video đến',
      body: 'Nghe máy sẽ rời Phòng học im lặng',
    });
    expect(p.has_video).toBe('1');
  });
});

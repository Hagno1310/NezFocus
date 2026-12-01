import { describe, expect, it } from 'vitest';
import { callPushOf } from './callPush';

describe('call push (REQ-NOTIF-02, SRS 5.6, CR-28 #49)', () => {
  it('call: id, video flag, title and the leave-room line', () => {
    expect(
      callPushOf({
        type: 'call',
        id: '20',
        has_video: '1',
        heading: 'Chi · Cuộc gọi video đến',
        body: 'Nghe máy sẽ rời Phòng học im lặng',
      }),
    ).toEqual({
      kind: 'call',
      id: '20',
      hasVideo: true,
      title: 'Chi · Cuộc gọi video đến',
      body: 'Nghe máy sẽ rời Phòng học im lặng',
    });
  });

  it('call_cancel: just the id', () => {
    expect(callPushOf({ type: 'call_cancel', id: '20' })).toEqual({
      kind: 'cancel',
      id: '20',
    });
  });

  it.each([
    [{ type: 'dm', channel_id: '5' }],
    [{ type: 'call', id: 'x' }],
    [null],
  ])('not a call push: %o', (data) => expect(callPushOf(data)).toBeNull());
});

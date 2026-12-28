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

  it('call: the leave-room line from `detail` (#338)', () => {
    expect(
      callPushOf({
        type: 'call',
        id: '20',
        has_video: '0',
        heading: 'Chi · Cuộc gọi thoại đến',
        detail: 'Nghe máy sẽ rời Phòng học im lặng',
        dataString: null,
      }),
    ).toMatchObject({
      kind: 'call',
      body: 'Nghe máy sẽ rời Phòng học im lặng',
    });
  });

  // #338: on Android expo-notifications copies data.body into `dataString`, never JSON.
  it.each([[''], ['Nghe máy sẽ rời Phòng học im lặng']])(
    'call with a non-JSON dataString %o (a server before #338)',
    (body) =>
      expect(
        callPushOf({
          type: 'call',
          id: '20',
          has_video: '0',
          heading: 'Chi · Cuộc gọi thoại đến',
          body,
          dataString: body,
        }),
      ).toMatchObject({ kind: 'call', id: '20', body }),
  );

  it('call_cancel with an empty dataString', () => {
    expect(
      callPushOf({ type: 'call_cancel', id: '20', body: '', dataString: '' }),
    ).toEqual({ kind: 'cancel', id: '20' });
  });

  it('data only in a JSON dataString', () => {
    expect(
      callPushOf({ dataString: '{"type":"call_cancel","id":"20"}' }),
    ).toEqual({ kind: 'cancel', id: '20' });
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

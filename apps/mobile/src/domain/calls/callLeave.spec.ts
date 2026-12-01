import { describe, expect, it } from 'vitest';
import { leaveParts } from './callLeave';

describe('nghe / gọi khi đang ở phòng (REQ-DMVC-01 AC8, spec 03 › incoming-call)', () => {
  it('Participant 31 phút, Host, Bình next → minutes + successor', () => {
    expect(leaveParts({ minutes: 31, host: { successor: 'Bình' } })).toEqual([
      { key: 'call.leave.kept', minutes: 31 },
      { key: 'call.leave.successor', name: 'Bình' },
    ]);
  });

  it('a voice room without a session: nothing more than the room', () => {
    expect(leaveParts({ minutes: null, host: null })).toEqual([]);
  });

  it('under one minute: no minutes part', () => {
    expect(leaveParts({ minutes: 0, host: null })).toEqual([]);
  });

  it('Host with no one able to take over', () => {
    expect(leaveParts({ minutes: 5, host: { successor: null } })).toEqual([
      { key: 'call.leave.kept', minutes: 5 },
      { key: 'call.leave.noSuccessor' },
    ]);
  });
});

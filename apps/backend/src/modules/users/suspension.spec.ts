import { isSuspended, suspensionEnd, suspensionOf } from './suspension.js';

const at = (s: string) => new Date(s);
const now = at('2026-10-19T14:46:00.000Z'); // 21:46 in Hà Nội

describe('suspensionEnd (REQ-SAFE-02)', () => {
  it('AC9: counts from the moment of confirming; permanent has no end', () => {
    expect(suspensionEnd('7d', now)).toEqual(at('2026-10-26T14:46:00.000Z'));
    expect(suspensionEnd('1d', now)).toEqual(at('2026-10-20T14:46:00.000Z'));
    expect(suspensionEnd('30d', now)).toEqual(at('2026-11-18T14:46:00.000Z'));
    expect(suspensionEnd('permanent', now)).toBeNull();
  });
});

describe('isSuspended / suspensionOf (CR-29)', () => {
  const lock = {
    suspendedAt: at('2026-10-19T14:46:00.000Z'),
    suspendedUntil: at('2026-10-26T14:46:00.000Z'),
    suspensionReason: 'scam' as const,
    suspensionMessage: 'Đừng bán đề nữa.',
  };

  it('holds until suspended_until, and for ever without one', () => {
    expect(isSuspended(lock, now)).toBe(true);
    expect(isSuspended(lock, lock.suspendedUntil)).toBe(false);
    expect(isSuspended({ ...lock, suspendedUntil: null }, now)).toBe(true);
    expect(isSuspended({ ...lock, suspendedAt: null }, now)).toBe(false);
  });

  it('gives the 40308 detail: end, reason and message only', () => {
    expect(suspensionOf(lock, now)).toEqual({
      until: lock.suspendedUntil,
      reason: 'scam',
      message: 'Đừng bán đề nữa.',
    });
    expect(suspensionOf(lock, at('2026-10-27T00:00:00.000Z'))).toBeNull();
  });
});

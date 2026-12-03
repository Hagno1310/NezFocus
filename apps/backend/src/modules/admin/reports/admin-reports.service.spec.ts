import { isOverdue, suspensionOf } from './admin-reports.service.js';

const at = (s: string) => new Date(s);

describe('isOverdue (REQ-ADMIN-03 AC8)', () => {
  const target = {
    status: 'open' as const,
    serverId: 1n,
    adminOnly: false,
    firstReportedAt: at('2026-10-18T13:07:00.000Z'), // 20:07 in Hà Nội
  };

  it('is not due at 20:07:00 the next day, and is from 20:07:01', () => {
    expect(isOverdue(target, at('2026-10-19T13:07:00.000Z'))).toBe(false);
    expect(isOverdue(target, at('2026-10-19T13:07:01.000Z'))).toBe(true);
  });

  it('never flags an admin-only case or a closed one', () => {
    const later = at('2026-10-25T00:00:00.000Z');
    expect(isOverdue({ ...target, adminOnly: true }, later)).toBe(false);
    expect(isOverdue({ ...target, serverId: null }, later)).toBe(false);
    expect(isOverdue({ ...target, status: 'actioned' as never }, later)).toBe(
      false,
    );
  });
});

describe('suspensionOf (REQ-SAFE-02, CR-29)', () => {
  const now = at('2026-10-19T14:40:00.000Z');

  it('is none without suspended_at, or once suspended_until has passed', () => {
    const none = {
      suspendedAt: null,
      suspendedUntil: null,
      suspensionReason: null,
    };
    expect(suspensionOf(none, now)).toBeNull();
    expect(
      suspensionOf(
        {
          suspendedAt: at('2026-10-10T00:00:00.000Z'),
          suspendedUntil: at('2026-10-11T00:00:00.000Z'),
          suspensionReason: 'scam',
        },
        now,
      ),
    ).toBeNull();
  });

  it('runs until suspended_until, and for ever without one', () => {
    const since = at('2026-10-19T02:00:00.000Z');
    expect(
      suspensionOf(
        {
          suspendedAt: since,
          suspendedUntil: at('2026-10-20T02:00:00.000Z'),
          suspensionReason: 'cheating',
        },
        now,
      ),
    ).toEqual({ until: '2026-10-20T02:00:00.000Z', reason: 'cheating' });
    expect(
      suspensionOf(
        { suspendedAt: since, suspendedUntil: null, suspensionReason: 'scam' },
        now,
      ),
    ).toEqual({ until: null, reason: 'scam' });
  });
});

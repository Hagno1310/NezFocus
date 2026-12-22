import { localDateIn } from '@nezfocus/shared';
import { DEV_PASSWORD, SAMPLE_USERS } from '../modules/users/users.seed.js';
import { demoShiftDays, fixed } from './fixture-time.js';
import { demoAccounts } from './seed-demo.js';

const now = new Date('2026-12-21T05:00:00Z'); // 12:00 in Vietnam
const day = (d: Date) => localDateIn(d.getTime(), 'Asia/Ho_Chi_Minh');

describe('seed-demo accounts (P4-B2.4 #194)', () => {
  it('refuses to run without a password of its own', () => {
    expect(() => demoAccounts(undefined, now)).toThrow('DEMO_PASSWORD');
    expect(() => demoAccounts('', now)).toThrow('DEMO_PASSWORD');
    expect(() => demoAccounts(DEV_PASSWORD, now)).toThrow(
      'public dev password',
    );
    expect(() => demoAccounts('short', now)).toThrow('password rules');
  });

  it('uses example.com addresses, so no mail reaches a stranger', () => {
    expect(demoAccounts('Demo#Pass2026', now).emailDomain).toBe('example.com');
  });

  it('#305: every account is made the morning before the oldest sample case, still in the KPI window', () => {
    const { createdAt } = demoAccounts('Demo#Pass2026', now);
    const at = SAMPLE_USERS.map((u) => createdAt!(u.username));
    // 19/10 → 20/12 (yesterday): the first handled case, 22/09 18:20, lands on 23/11 18:20.
    const firstCase = fixed(demoShiftDays(now), '2026-09-22T18:20:00+07:00');
    expect(new Set(at.map(day))).toEqual(new Set(['2026-11-23']));
    expect(Math.max(...at.map((d) => d.getTime()))).toBeLessThan(
      firstCase.getTime(),
    );
    // An first, then the list order, so the admin's newest-first list stays as before.
    expect([...at].sort((a, b) => +a - +b)).toEqual(at);
    expect(new Set(at.map(Number)).size).toBe(at.length);
  });
});

import { localDateIn } from '@nezfocus/shared';
import { DEV_PASSWORD, SAMPLE_USERS } from '../modules/users/users.seed.js';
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

  it('spreads sign-ups over the 30-day KPI window, An first', () => {
    const { createdAt } = demoAccounts('Demo#Pass2026', now);
    const days = SAMPLE_USERS.map((u) => day(createdAt!(u.username)));
    expect(days[0]).toBe('2026-11-22'); // 29 days back
    expect(days.at(-1)).toBe('2026-12-19'); // 2 days back: past its first 24 hours
    expect([...days].sort()).toEqual(days);
  });
});

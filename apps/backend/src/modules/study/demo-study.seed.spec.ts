import { addDays, QUALIFIED_DAY_MINUTES } from '@nezfocus/shared';
import { SAMPLE_USERS } from '../users/users.seed.js';
import { demoDays, topUpSeconds } from './demo-study.seed.js';
import { streakRun, visibleStreak } from './streak.js';

const today = '2026-12-21';
const qualified = (username: string, from: string) =>
  demoDays(username, from, today)
    .filter((d) => d.focusedMin >= QUALIFIED_DAY_MINUTES)
    .map((d) => d.date);

describe('demo study history (P4-B2.4 #194)', () => {
  it('runs from the sign-up day to yesterday, leaving today to the live demo', () => {
    const days = demoDays('dung.pham', '2026-11-22', today);
    expect(days[0]!.date).toBe('2026-11-22');
    expect(days.every((d) => d.date < today)).toBe(true);
    expect(demoDays('dung.pham', today, today)).toEqual([]);
  });

  it('is the same history on every run', () => {
    expect(demoDays('lan.vu', '2026-11-25', today)).toEqual(
      demoDays('lan.vu', '2026-11-25', today),
    );
  });

  it('studies Solo on the sign-up day, long enough to count as activated (CR-29 B3)', () => {
    for (const u of SAMPLE_USERS) {
      const [first] = demoDays(u.username, '2026-11-30', today);
      expect(first!.soloMin).toBe(first!.focusedMin);
      expect(first!.focusedMin).toBeGreaterThanOrEqual(15);
    }
  });

  it('gives An a streak that still shows today (REQ-STUDY-03)', () => {
    const run = streakRun(qualified('an.nguyen', '2026-11-22'));
    expect(run.last).toBe(addDays(today, -1));
    expect(visibleStreak(run, today)).toBeGreaterThanOrEqual(8);
  });

  it('keeps every day under the daily cap, Solo inside the focused total', () => {
    for (const u of SAMPLE_USERS)
      for (const d of demoDays(u.username, '2026-11-22', today)) {
        expect(d.soloMin).toBeLessThanOrEqual(d.focusedMin);
        expect(d.focusedMin).toBeLessThan(16 * 60);
      }
  });

  it('lets some accounts drop off, so D7 retention is not everyone', () => {
    const backOnDay7 = SAMPLE_USERS.filter((u) =>
      demoDays(u.username, '2026-11-22', today).some(
        (d) => d.date === '2026-11-29',
      ),
    );
    expect(backOnDay7.length).toBeGreaterThan(0);
    expect(backOnDay7.length).toBeLessThan(SAMPLE_USERS.length);
  });

  it("tops up a regular's last-week day left under 15 minutes by a test session", () => {
    const days = demoDays('an.nguyen', '2026-11-22', today);
    const yesterday = days.find((d) => d.date === addDays(today, -1))!;
    expect(yesterday.forced).toBe(true);
    expect(topUpSeconds(yesterday, 8 * 60)).toBe(
      yesterday.focusedMin * 60 - 8 * 60,
    );
    expect(topUpSeconds(yesterday, 20 * 60)).toBe(0);
  });

  it('leaves days that need not count alone, however short', () => {
    const loose = demoDays('lan.vu', '2026-11-22', today).find(
      (d) => !d.forced,
    )!;
    expect(topUpSeconds(loose, 60)).toBe(0);
  });
});

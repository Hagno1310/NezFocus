import { describe, expect, it } from 'vitest';
import { roomAlerts } from './roomAlerts';
import { session } from './roomSessions.fixture';

const MIN = 60_000;
const utc = (hhmm: string) => Date.parse(`2026-10-18T${hhmm}:00.000Z`);

// Spec 03 sample: Vòng 2 (25/5) ends 22:06 local = 15:06Z; now 21:47 = 14:47Z.
const NOW = utc('14:47');

describe('roomAlerts (SRS 7.3.6 step 2: phase changes of the next 2 hours, at most 16)', () => {
  it('STUDY-01 AC4: focus ends → "to-break" with the break minutes, then "to-focus" with the focus minutes', () => {
    const alerts = roomAlerts(session(), 0, NOW);
    expect(alerts.slice(0, 3)).toEqual([
      { at: new Date(utc('15:06')), kind: 'to-break', minutes: 5 },
      { at: new Date(utc('15:11')), kind: 'to-focus', minutes: 25 },
      { at: new Date(utc('15:36')), kind: 'to-break', minutes: 5 },
    ]);
  });

  it('stops at 2 hours from now', () => {
    const alerts = roomAlerts(session(), 0, NOW);
    expect(alerts.at(-1)!.at.getTime()).toBeLessThanOrEqual(NOW + 120 * MIN);
    // 15:06 … 16:41 every 25/5; 17:06 is past 16:47.
    expect(alerts).toHaveLength(8);
    expect(alerts.at(-1)!.at).toEqual(new Date(utc('16:41')));
  });

  it('never more than 16, even with 1-minute phases', () => {
    const alerts = roomAlerts(
      session({
        cycle_config: { focus_min: 5, short_break_min: 1 },
        phase_ends_at: new Date(NOW + MIN).toISOString(),
      }),
      0,
      NOW,
    );
    expect(alerts).toHaveLength(16);
  });

  it('names the long break and its minutes when the round earns it', () => {
    const alerts = roomAlerts(
      session({
        cycle_config: {
          focus_min: 25,
          short_break_min: 5,
          long_break_min: 15,
          long_break_every: 2,
        },
      }),
      0,
      NOW,
    );
    expect(alerts[0]).toEqual({
      at: new Date(utc('15:06')),
      kind: 'to-long-break',
      minutes: 15,
    });
    expect(alerts[1]).toEqual({
      at: new Date(utc('15:21')),
      kind: 'to-focus',
      minutes: 25,
    });
  });

  it('STUDY-11 AC6: the pending cycle takes over from the next phase', () => {
    const alerts = roomAlerts(
      session({ next_cycle_config: { focus_min: 50, short_break_min: 10 } }),
      0,
      NOW,
    );
    expect(alerts.slice(0, 2)).toEqual([
      { at: new Date(utc('15:06')), kind: 'to-break', minutes: 10 },
      { at: new Date(utc('15:16')), kind: 'to-focus', minutes: 50 },
    ]);
  });

  it('7.3.6 step 1: times are on the phone clock (backend time − offset)', () => {
    const offset = 2 * MIN; // the phone runs 2 minutes behind the backend
    const alerts = roomAlerts(session(), offset, NOW - offset);
    expect(alerts[0]!.at).toEqual(new Date(utc('15:06') - offset));
  });

  it('phases already over (app reopened late) are skipped, not told', () => {
    const alerts = roomAlerts(session(), 0, utc('15:08'));
    expect(alerts[0]).toEqual({
      at: new Date(utc('15:11')),
      kind: 'to-focus',
      minutes: 25,
    });
  });

  it('a paused session has no alerts', () => {
    expect(
      roomAlerts(
        session({
          status: 'paused',
          phase_ends_at: null,
          paused_remaining_ms: 10 * MIN,
        }),
        0,
        NOW,
      ),
    ).toEqual([]);
  });
});

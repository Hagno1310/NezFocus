import { roomClockAt, type RoomClock } from '@nezfocus/shared';

// S-ROOM-07 notifications of a Room Session.
export type RoomAlert = {
  at: Date;
  kind: 'to-break' | 'to-long-break' | 'to-focus';
  minutes: number;
};

const HORIZON_MS = 2 * 60 * 60_000; // SRS 7.3.6 step 2: the next 2 hours
const MAX_ALERTS = 16; // under iOS's 64 pending notifications

// SRS 7.3.6 step 2: a Room Session runs on by itself, so every phase change up to the horizon.
export function roomAlerts(
  session: RoomClock,
  offsetMs: number,
  localNow: number,
): RoomAlert[] {
  if (session.status !== 'running') return [];
  const now = localNow + offsetMs;
  const alerts: RoomAlert[] = [];
  let clock = roomClockAt(session, now);
  while (alerts.length < MAX_ALERTS) {
    const end = Date.parse(clock.phase_ends_at!);
    if (end > now + HORIZON_MS) break;
    clock = roomClockAt(clock, end);
    const c = clock.cycle_config;
    alerts.push({
      at: new Date(end - offsetMs),
      kind:
        clock.phase === 'focus'
          ? 'to-focus'
          : clock.phase === 'long_break'
            ? 'to-long-break'
            : 'to-break',
      minutes:
        clock.phase === 'focus'
          ? c.focus_min
          : clock.phase === 'long_break'
            ? c.long_break_min!
            : c.short_break_min,
    });
  }
  return alerts;
}

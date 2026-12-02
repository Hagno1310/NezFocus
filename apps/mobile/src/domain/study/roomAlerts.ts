import { roomClockAt, type FocusPhase, type RoomClock } from '@nezfocus/shared';

type RoomAlert = {
  at: Date;
  kind: 'to-break' | 'to-long-break' | 'to-focus';
  minutes: number;
};

const HORIZON_MS = 2 * 60 * 60_000; // SRS 7.3.6 step 2: the next 2 hours
const MAX_ALERTS = 16; // SRS 7.3.6 step 2

// S-ROOM-07: what each phase change into `phase` says, and the minutes it names.
const INTO: Record<
  FocusPhase,
  { kind: RoomAlert['kind']; minutes: (c: RoomClock['cycle_config']) => number }
> = {
  focus: { kind: 'to-focus', minutes: (c) => c.focus_min },
  short_break: { kind: 'to-break', minutes: (c) => c.short_break_min },
  long_break: { kind: 'to-long-break', minutes: (c) => c.long_break_min! },
};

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
    const into = INTO[clock.phase];
    alerts.push({
      at: new Date(end - offsetMs),
      kind: into.kind,
      minutes: into.minutes(clock.cycle_config),
    });
  }
  return alerts;
}

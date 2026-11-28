import { localDate } from '../study/focused-time.js';

const SPAN_MS = 26 * 3600_000; // longer than any local day

// Binary search for where the local date changes, so DST needs no special case.
const edge = (from: number, to: number, timezone: string) => {
  const day = localDate(from, timezone);
  let same = from;
  let other = to;
  while (Math.abs(other - same) > 1) {
    const mid = Math.floor((same + other) / 2);
    if (localDate(mid, timezone) === day) same = mid;
    else other = mid;
  }
  return Math.max(same, other);
};

// REQ-SAFE-01 (v1.6): the user's calendar day, like the streak (CR-07 #11).
export function localDayOf(t: Date, timezone: string) {
  const ms = t.getTime();
  return {
    start: new Date(edge(ms, ms - SPAN_MS, timezone)),
    end: new Date(edge(ms, ms + SPAN_MS, timezone)),
  };
}

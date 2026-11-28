import { localDate } from '../study/focused-time.js';

const SPAN_MS = 26 * 3600_000; // longer than any local day

// Binary search, so DST needs no special case: towards `to`, where the local date of `from`
// changes. The later of the two instants either side of the change is a day's first instant.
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

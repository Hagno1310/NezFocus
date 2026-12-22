import { addDays, daysBetween, localDateIn } from '@nezfocus/shared';

const DAY_MS = 86_400_000;
const ZONE = 'Asia/Ho_Chi_Minh'; // UTC+7, no daylight saving: a whole-day shift keeps the clock time

// The frames' "today" (W1 world 19/10/2026 21:40, 02 › Tin mẫu 18/10): the sample chat, reports,
// servers and friends are dated around it.
export const FIXTURE_DAY = '2026-10-19';

// #305: on the demo server that day becomes yesterday, so the sample world is days old, never in
// the future, and the accounts can be made before all of it.
export const demoShiftDays = (now: Date) =>
  daysBetween(FIXTURE_DAY, addDays(localDateIn(now.getTime(), ZONE), -1));

// A sample date as stored: the dev seed keeps the frames' dates (shiftDays unset).
export const fixed = (shiftDays: number | undefined, at: Date | string) =>
  new Date(new Date(at).getTime() + (shiftDays ?? 0) * DAY_MS);

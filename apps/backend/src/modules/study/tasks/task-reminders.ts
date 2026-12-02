import type { TaskReminderWindow } from '@nezfocus/shared';

const HOUR_MS = 3_600_000;
// A mark found later than this (board turned back on, backend down) is skipped: "Còn 24 giờ"
// with 9 hours left would be wrong.
const LATE_MS = 30 * 60_000;

// REQ-STUDY-06: before the deadline, nearest first.
const WINDOWS = [
  { window: '2h', ms: 2 * HOUR_MS, column: 'reminded2hAt' },
  { window: '24h', ms: 24 * HOUR_MS, column: 'reminded24hAt' },
] as const;

type Marks = { reminded24hAt: Date | null; reminded2hAt: Date | null };
type Reminded = Marks & { dueAt: Date | null };

const passed = (due: Date, now: Date) =>
  WINDOWS.filter((w) => due.getTime() - w.ms <= now.getTime());

// Spec 05 "Hạn dưới 2 giờ khi tạo": a new deadline only gets the reminders still ahead.
export function passedReminders(due: Date | null, now: Date): Marks {
  const behind = due ? passed(due, now) : [];
  return {
    reminded24hAt: behind.some((w) => w.window === '24h') ? now : null,
    reminded2hAt: behind.some((w) => w.window === '2h') ? now : null,
  };
}

// The reminder due now, if any: the nearest mark passed and not sent yet. Every passed mark
// is set so an older one never goes out after a newer one.
export function reminderAt(
  task: Reminded,
  now: Date,
): {
  send: TaskReminderWindow | null;
  mark: { reminded24hAt?: Date; reminded2hAt?: Date };
} | null {
  const { dueAt } = task;
  if (!dueAt || dueAt <= now) return null;
  const behind = passed(dueAt, now);
  const nearest = behind[0];
  if (!nearest || task[nearest.column]) return null;
  const late = now.getTime() - (dueAt.getTime() - nearest.ms) > LATE_MS;
  return {
    send: late ? null : nearest.window,
    mark: Object.fromEntries(
      behind.filter((w) => !task[w.column]).map((w) => [w.column, now]),
    ),
  };
}

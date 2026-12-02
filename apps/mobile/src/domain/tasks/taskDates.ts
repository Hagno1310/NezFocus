import { addDays, type TaskStatus } from '@nezfocus/shared';
import { localTime } from '../study/stats';

// Spec 05 › Thời gian: the day part of a deadline; the words come from i18n.
export type DayPart =
  | { kind: 'today' }
  | { kind: 'tomorrow' }
  | { kind: 'weekday'; weekday: number; date: string } // 0 = Sunday · "Thứ 6, 23/10"
  | { kind: 'date'; date: string }; // "05/11", "05/01/2027" (year only when not this one)

export type When = { day: DayPart; time: string };

const weekdayOf = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();

// `past`: overdue or the moment it was done — "Hôm nay" or dd/MM, never a weekday.
export function whenOf(
  iso: string,
  now: number,
  timeZone: string,
  past = false,
): When {
  const at = localTime(iso, timeZone);
  const today = localTime(new Date(now).toISOString(), timeZone).date;
  const [y, m, d] = at.date.split('-');
  const date = `${d}/${m}${y === today.slice(0, 4) ? '' : `/${y}`}`;
  const day: DayPart =
    at.date === today
      ? { kind: 'today' }
      : past || at.date < today
        ? { kind: 'date', date }
        : at.date === addDays(today, 1)
          ? { kind: 'tomorrow' }
          : at.date <= addDays(today, 7)
            ? { kind: 'weekday', weekday: weekdayOf(at.date), date }
            : { kind: 'date', date };
  return { day, time: at.time };
}

export type TaskMeta =
  | { kind: 'done'; when: When }
  | { kind: 'overdue'; when: When }
  | { kind: 'due'; when: When }
  | { kind: 'none' };

// C-12 dòng phụ: a done task shows when it was done, never "Quá hạn" (CR-20 #6).
export function taskMeta(
  task: {
    status: TaskStatus;
    due_at: string | null;
    completed_at: string | null;
    updated_at: string;
  },
  now: number,
  timeZone: string,
): TaskMeta {
  if (task.status === 'done')
    return {
      kind: 'done',
      when: whenOf(task.completed_at ?? task.updated_at, now, timeZone, true),
    };
  if (task.due_at === null) return { kind: 'none' };
  return Date.parse(task.due_at) < now
    ? { kind: 'overdue', when: whenOf(task.due_at, now, timeZone, true) }
    : { kind: 'due', when: whenOf(task.due_at, now, timeZone) };
}

// The UTC moment of a local day and time in a time zone (DST included).
export function zonedMoment(date: string, time: string, timeZone: string) {
  const wall = Date.parse(`${date}T${time}:00Z`);
  const offsetAt = (ms: number) => {
    const l = localTime(new Date(ms).toISOString(), timeZone);
    return (
      Date.parse(`${l.date}T${l.time}:00Z`) - Math.floor(ms / 60_000) * 60_000
    );
  };
  const first = wall - offsetAt(wall);
  return wall - offsetAt(first);
}

export const DEFAULT_DUE_TIME = '23:59'; // DEC-42

export type DueDraft = { date: string; time: string };

export const dueAtOf = (due: DueDraft, timeZone: string) =>
  new Date(zonedMoment(due.date, due.time, timeZone)).toISOString();

export const draftOf = (iso: string, timeZone: string): DueDraft =>
  localTime(iso, timeZone);

// S-TASK-03 `deadline-sheet`: "Hôm nay" · "Ngày mai" · "Thứ 6 tới" (the first Friday after today).
export function quickDays(now: number, timeZone: string) {
  const today = localTime(new Date(now).toISOString(), timeZone).date;
  let friday = addDays(today, 1);
  while (weekdayOf(friday) !== 5) friday = addDays(friday, 1);
  return { today, tomorrow: addDays(today, 1), friday };
}

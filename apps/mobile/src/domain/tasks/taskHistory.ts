import {
  addDays,
  type MessageAuthor,
  type TaskHistoryEntry,
  type TaskStatus,
} from '@nezfocus/shared';
import { localTime } from '../study/stats';
import { DEFAULT_DUE_TIME } from './taskDates';

// Spec 05 › Dữ liệu nhất quán: the viewer is "Bạn" / "bạn", anyone else by name; null = a
// deleted account.
export type Who = { me: true } | { me: false; name: string | null };

export type HistoryLine =
  | { kind: 'created'; actor: Who }
  | { kind: 'title'; actor: Who; title: string }
  | { kind: 'description'; actor: Who } // chốt #32: never the text itself
  | { kind: 'due-set'; actor: Who; due: string }
  | { kind: 'due-changed'; actor: Who; from: string; to: string }
  | { kind: 'due-cleared'; actor: Who }
  | { kind: 'added'; actor: Who; user: Who }
  | { kind: 'self-added'; actor: Who }
  | { kind: 'removed'; actor: Who; user: Who }
  | { kind: 'left-task'; actor: Who }
  | { kind: 'left-server'; user: Who } // CR-28 #50
  | { kind: 'status'; actor: Who; from: TaskStatus; to: TaskStatus };

const whoOf = (p: MessageAuthor | null, meId: string | null): Who =>
  p && p.id === meId
    ? { me: true }
    : { me: false, name: p ? (p.display_name ?? p.username) : null };

const today = (now: number, timeZone: string) =>
  localTime(new Date(now).toISOString(), timeZone).date;

// "20/10", "05/01/2027": the year only when it is not this one.
const shortDate = (date: string, thisYear: string) => {
  const [y, m, d] = date.split('-');
  return `${d}/${m}${y === thisYear ? '' : `/${y}`}`;
};

// Chốt #32: a deadline in a history line is "dd/MM" at 23:59, otherwise "dd/MM · HH:mm".
export function historyDue(iso: string, now: number, timeZone: string) {
  const at = localTime(iso, timeZone);
  const date = shortDate(at.date, today(now, timeZone).slice(0, 4));
  return at.time === DEFAULT_DUE_TIME ? date : `${date} · ${at.time}`;
}

export function historyLine(
  e: TaskHistoryEntry,
  meId: string | null,
  now: number,
  timeZone: string,
): HistoryLine | null {
  const actor = whoOf(e.actor, meId);
  const due = (iso: string) => historyDue(iso, now, timeZone);
  switch (e.action) {
    case 'created':
      return { kind: 'created', actor };
    case 'title_changed':
      return { kind: 'title', actor, title: e.new };
    case 'description_changed':
      return { kind: 'description', actor };
    case 'due_changed':
      if (e.new === null) return { kind: 'due-cleared', actor };
      if (e.old === null) return { kind: 'due-set', actor, due: due(e.new) };
      return { kind: 'due-changed', actor, from: due(e.old), to: due(e.new) };
    case 'status_changed':
      return { kind: 'status', actor, from: e.old, to: e.new };
    case 'assignee_added':
      return e.actor?.id === e.user.id
        ? { kind: 'self-added', actor }
        : { kind: 'added', actor, user: whoOf(e.user, meId) };
    case 'assignee_removed':
      if (e.left_server)
        return { kind: 'left-server', user: whoOf(e.user, meId) };
      return e.actor?.id === e.user.id
        ? { kind: 'left-task', actor }
        : { kind: 'removed', actor, user: whoOf(e.user, meId) };
    case 'deleted':
      return null; // the task is gone: no screen shows it
  }
}

export type HistoryStamp =
  | { kind: 'time'; time: string }
  | { kind: 'yesterday' }
  | { kind: 'date'; date: string };

// S-TASK-02 Lịch sử (3 lines): today "20:05", "Hôm qua", earlier "16/10".
export function historyStamp(
  iso: string,
  now: number,
  timeZone: string,
): HistoryStamp {
  const at = localTime(iso, timeZone);
  const day = today(now, timeZone);
  if (at.date === day) return { kind: 'time', time: at.time };
  if (at.date === addDays(day, -1)) return { kind: 'yesterday' };
  return { kind: 'date', date: shortDate(at.date, day.slice(0, 4)) };
}

export type HistoryDay =
  { kind: 'today' } | { kind: 'yesterday' } | { kind: 'date'; date: string };

// S-TASK-02 `history`: every line under its day ("HÔM NAY", "HÔM QUA", "16/10"), newest first.
export function historyDays<E extends { created_at: string }>(
  entries: readonly E[],
  now: number,
  timeZone: string,
) {
  const day = today(now, timeZone);
  const days: {
    key: string;
    day: HistoryDay;
    entries: (E & { time: string })[];
  }[] = [];
  for (const e of entries) {
    const at = localTime(e.created_at, timeZone);
    let group = days.at(-1);
    if (group?.key !== at.date) {
      group = {
        key: at.date,
        day:
          at.date === day
            ? { kind: 'today' }
            : at.date === addDays(day, -1)
              ? { kind: 'yesterday' }
              : { kind: 'date', date: shortDate(at.date, day.slice(0, 4)) },
        entries: [],
      };
      days.push(group);
    }
    group.entries.push({ ...e, time: at.time });
  }
  return days;
}

// Edge `removed-while-viewing`: someone else took me off the task I am looking at.
export const removedBy = (
  before: { assignees: readonly { id: string }[] },
  after: { assignees: readonly { id: string }[] },
  meId: string | null,
  updatedBy: string,
) =>
  updatedBy !== meId &&
  before.assignees.some((a) => a.id === meId) &&
  !after.assignees.some((a) => a.id === meId);

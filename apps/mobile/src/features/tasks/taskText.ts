import type { TFunction } from 'i18next';
import type { TaskStatus } from '@nezfocus/shared';
import type { DayPart, TaskMeta, When } from '../../domain/tasks/taskDates';
import type {
  HistoryDay,
  HistoryLine,
  HistoryStamp,
  Who,
} from '../../domain/tasks/taskHistory';

const EN_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Spec 05 › Thời gian: "Hôm nay", "Ngày mai", "Thứ 6, 23/10", "05/11", "05/01/2027".
export function dayText(t: TFunction, d: DayPart) {
  return d.kind === 'today'
    ? t('tasks.today')
    : d.kind === 'tomorrow'
      ? t('tasks.tomorrow')
      : d.kind === 'date'
        ? d.date
        : d.weekday === 0
          ? t('tasks.sunday', { date: d.date })
          : t('tasks.weekday', {
              n: d.weekday + 1,
              name: EN_DAYS[d.weekday],
              date: d.date,
            });
}

// "Hôm nay · 21:00", "Thứ 6, 23/10 · 23:59", "05/01/2027 · 09:00".
export const whenText = (t: TFunction, when: When) =>
  t('tasks.when', { day: dayText(t, when.day), time: when.time });

// C-12 dòng phụ (no server name: the Task Board is inside one channel).
export function metaText(t: TFunction, meta: TaskMeta) {
  switch (meta.kind) {
    case 'none':
      return t('tasks.noDue');
    case 'done':
      return t('tasks.doneAt', { when: whenText(t, meta.when) });
    case 'overdue':
      return t('tasks.overdue', { when: whenText(t, meta.when) });
    case 'due':
      return whenText(t, meta.when);
  }
}

export const statusLabel = (t: TFunction, s: TaskStatus) =>
  t(
    s === 'todo'
      ? 'tasks.statusTodo'
      : s === 'doing'
        ? 'tasks.statusDoing'
        : 'tasks.statusDone',
  );

// "Chi" · "Chi và Dũng" · "Chi, Dũng và Hà".
export function namesText(t: TFunction, names: readonly string[]) {
  if (names.length < 2) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')}${t('tasks.and')}${names.at(-1)}`;
}

// Spec 05 › Dữ liệu nhất quán: "Bạn" opens a line, "bạn" inside it; anyone else by name.
const whoText = (t: TFunction, who: Who, start: boolean) =>
  who.me
    ? start
      ? t('tasks.whoMe')
      : t('tasks.you')
    : (who.name ?? t('tasks.deletedAccount'));

// Chốt #32 › Câu Lịch sử.
export function historyText(t: TFunction, line: HistoryLine) {
  if (line.kind === 'left-server')
    return t('tasks.hLeftServer', { user: whoText(t, line.user, true) });
  const who = whoText(t, line.actor, true);
  switch (line.kind) {
    case 'created':
      return t('tasks.hCreated', { who });
    case 'title':
      return t('tasks.hTitle', { who, title: line.title });
    case 'description':
      return t('tasks.hDescription', { who });
    case 'due-set':
      return t('tasks.hDueSet', { who, due: line.due });
    case 'due-changed':
      return t('tasks.hDueChanged', { who, from: line.from, to: line.to });
    case 'due-cleared':
      return t('tasks.hDueCleared', { who });
    case 'added':
      return t('tasks.hAdded', { who, user: whoText(t, line.user, false) });
    case 'self-added':
      return t('tasks.hSelfAdded', { who });
    case 'removed':
      return t('tasks.hRemoved', { who, user: whoText(t, line.user, false) });
    case 'left-task':
      return t('tasks.hLeftTask', { who });
    case 'status':
      return t('tasks.hStatus', {
        who,
        from: statusLabel(t, line.from),
        to: statusLabel(t, line.to),
      });
  }
}

export const stampText = (t: TFunction, s: HistoryStamp) =>
  s.kind === 'time'
    ? s.time
    : s.kind === 'yesterday'
      ? t('tasks.yesterday')
      : s.date;

export const historyDayText = (t: TFunction, d: HistoryDay) =>
  d.kind === 'today'
    ? t('tasks.historyToday')
    : d.kind === 'yesterday'
      ? t('tasks.historyYesterday')
      : d.date;

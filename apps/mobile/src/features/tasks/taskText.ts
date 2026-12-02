import type { TFunction } from 'i18next';
import type { TaskStatus } from '@nezfocus/shared';
import type { DayPart, TaskMeta, When } from '../../domain/tasks/taskDates';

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

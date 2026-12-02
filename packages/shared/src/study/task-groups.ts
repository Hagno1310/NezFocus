import { addDays } from './local-date.js';

// What the grouping reads of a Task; the rest of the row rides along.
export type GroupableTask = {
  id: string;
  status: 'todo' | 'doing' | 'done';
  due_at: string | null;
  completed_at: string | null;
  created_at: string;
};

const ms = (iso: string) => Date.parse(iso);
const byId = (a: GroupableTask, b: GroupableTask) =>
  a.id.length - b.id.length || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const byCreation = (a: GroupableTask, b: GroupableTask) =>
  ms(a.created_at) - ms(b.created_at) || byId(a, b);
// Spec 05 › Thứ tự trong nhóm: deadline ascending, a tie goes to the one created first,
// no deadline last by creation.
const byDeadline = (a: GroupableTask, b: GroupableTask) => {
  if (a.due_at === null || b.due_at === null)
    return a.due_at === b.due_at
      ? byCreation(a, b)
      : a.due_at === null
        ? 1
        : -1;
  return ms(a.due_at) - ms(b.due_at) || byCreation(a, b);
};
// DEC-40: newest done first.
const byCompletion = (a: GroupableTask, b: GroupableTask) =>
  ms(b.completed_at ?? b.created_at) - ms(a.completed_at ?? a.created_at) ||
  byId(b, a);

// 'YYYY-MM-DD' of a moment in a time zone.
export const localDateIn = (at: string | number, timeZone: string) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(at));

export type MyTaskGroups<T extends GroupableTask> = {
  overdue: T[];
  today: T[];
  next7Days: T[];
  later: T[];
  noDue: T[];
  done: T[];
};

// REQ-STUDY-08: Quá hạn / Hôm nay / 7 ngày tới (tomorrow to the end of the 7th day) / Sau đó /
// Không hạn, then Đã xong. Days in the user's time zone; a done task is never overdue.
export function groupMyTasks<T extends GroupableTask>(
  tasks: readonly T[],
  now: number,
  timeZone: string,
): MyTaskGroups<T> {
  const today = localDateIn(now, timeZone);
  const lastOfWeek = addDays(today, 7);
  const g: MyTaskGroups<T> = {
    overdue: [],
    today: [],
    next7Days: [],
    later: [],
    noDue: [],
    done: [],
  };
  for (const t of tasks) {
    if (t.status === 'done') g.done.push(t);
    else if (t.due_at === null) g.noDue.push(t);
    else if (ms(t.due_at) < now) g.overdue.push(t);
    else {
      const day = localDateIn(t.due_at, timeZone);
      if (day === today) g.today.push(t);
      else if (day <= lastOfWeek) g.next7Days.push(t);
      else g.later.push(t);
    }
  }
  for (const k of ['overdue', 'today', 'next7Days', 'later', 'noDue'] as const)
    g[k].sort(byDeadline);
  g.done.sort(byCompletion);
  return g;
}

// SRS 3.1: the Việc tab badge.
export const myTasksBadge = (g: MyTaskGroups<GroupableTask>) =>
  g.overdue.length + g.today.length;

// REQ-STUDY-06, S-HOME-03 `task-board`: ĐANG LÀM / CẦN LÀM / XONG.
export function groupBoardTasks<T extends GroupableTask>(tasks: readonly T[]) {
  const g = { doing: [] as T[], todo: [] as T[], done: [] as T[] };
  for (const t of tasks) g[t.status].push(t);
  g.doing.sort(byDeadline);
  g.todo.sort(byDeadline);
  g.done.sort(byCompletion);
  return g;
}

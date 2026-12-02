import { groupMyTasks, type GroupableTask } from '@nezfocus/shared';
import { boardRows, type BoardGroup } from './boardRows';

export type MyGroup =
  'overdue' | 'today' | 'next7Days' | 'later' | 'noDue' | 'done';

export type MyRow<T> =
  | { kind: 'head'; group: MyGroup | BoardGroup; count: number; open: boolean }
  | { kind: 'task'; task: T }
  | { kind: 'more' };

const ORDER = ['overdue', 'today', 'next7Days', 'later', 'noDue'] as const;

// S-TASK-01: Quá hạn / Hôm nay / 7 ngày tới / Sau đó / Không hạn, then Đã xong folded until
// tapped, 50 at a time (DEC-40); empty groups hidden. A search groups as the Task Board does
// (ĐANG LÀM / CẦN LÀM / XONG open). `groupNow`: the moment of the last load — a row changes
// group only on reopening the tab or pulling to refresh (05 › Chỉ ghi luật); `held`: rows just
// changed stay where they were until their toast hides (C-12).
export function myTaskRows<T extends GroupableTask>({
  tasks,
  held,
  groupNow,
  timeZone,
  doneCount,
  doneOpen,
  hasMore,
  searching,
}: {
  tasks: readonly T[];
  held: ReadonlyMap<string, T>;
  groupNow: number;
  timeZone: string;
  doneCount: number;
  doneOpen: boolean;
  hasMore: boolean;
  searching: boolean;
}): MyRow<T>[] {
  if (searching)
    return boardRows({
      tasks,
      held,
      doneCount,
      doneOpen: true,
      hasMore,
      searching,
    });
  const current = new Map(tasks.map((t) => [t.id, t]));
  const groups = groupMyTasks(
    tasks.map((t) => held.get(t.id) ?? t),
    groupNow,
    timeZone,
  );
  const rows: MyRow<T>[] = [];
  const put = (list: readonly T[]) => {
    for (const t of list) rows.push({ kind: 'task', task: current.get(t.id)! });
  };
  for (const group of ORDER) {
    const list = groups[group];
    if (!list.length) continue;
    rows.push({ kind: 'head', group, count: list.length, open: true });
    put(list);
  }
  if (groups.done.length) {
    rows.push({
      kind: 'head',
      group: 'done',
      count: Math.max(doneCount, groups.done.length),
      open: doneOpen,
    });
    if (doneOpen) {
      put(groups.done);
      if (hasMore) rows.push({ kind: 'more' });
    }
  }
  return rows;
}

// S-TASK-01 `all-done`: done ones left, nothing open.
export const allDone = <T>(rows: readonly MyRow<T>[]) =>
  rows.length > 0 && rows.every((r) => r.kind !== 'head' || r.group === 'done');

// Chip lọc: "Tất cả" then every server with a task in the list, in the rail's order (SRS 3.1).
export function taskServers(
  tasks: readonly { server_id: string; server_name: string }[],
  railOrder: readonly string[],
) {
  const seen = new Map<string, string>();
  for (const t of tasks) seen.set(t.server_id, t.server_name);
  const at = (id: string) => {
    const i = railOrder.indexOf(id);
    return i < 0 ? railOrder.length : i;
  };
  return [...seen]
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => at(a.id) - at(b.id) || a.name.localeCompare(b.name));
}

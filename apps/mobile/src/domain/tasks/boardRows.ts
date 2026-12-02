import { groupBoardTasks, type GroupableTask } from '@nezfocus/shared';

export type BoardGroup = 'doing' | 'todo' | 'done';

export type BoardRow<T> =
  | { kind: 'head'; group: BoardGroup; count: number; open: boolean }
  | { kind: 'task'; task: T }
  | { kind: 'more' };

// S-HOME-03 `task-board` / `task-search`: ĐANG LÀM / CẦN LÀM / XONG, empty groups hidden. Xong is
// folded until tapped (open while searching) and loads 50 at a time (DEC-40). `held`: tasks just
// changed, grouped as they were until their toast hides (C-12, CR-20 #2).
export function boardRows<T extends GroupableTask>({
  tasks,
  held,
  doneCount,
  doneOpen,
  hasMore,
  searching,
}: {
  tasks: readonly T[];
  held: ReadonlyMap<string, T>;
  doneCount: number;
  doneOpen: boolean;
  hasMore: boolean;
  searching: boolean;
}): BoardRow<T>[] {
  const current = new Map(tasks.map((t) => [t.id, t]));
  const groups = groupBoardTasks(tasks.map((t) => held.get(t.id) ?? t));
  const rows: BoardRow<T>[] = [];
  for (const group of ['doing', 'todo', 'done'] as const) {
    const list = groups[group];
    if (!list.length) continue;
    const done = group === 'done';
    const open = !done || doneOpen || searching;
    rows.push({
      kind: 'head',
      group,
      count: done && hasMore ? doneCount : list.length,
      open,
    });
    if (!open) continue;
    for (const t of list) rows.push({ kind: 'task', task: current.get(t.id)! });
    if (done && hasMore) rows.push({ kind: 'more' });
  }
  return rows;
}

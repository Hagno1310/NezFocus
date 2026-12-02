import { describe, expect, it } from 'vitest';
import { boardRows, type BoardRow } from './boardRows';

type T = {
  id: string;
  status: 'todo' | 'doing' | 'done';
  due_at: string | null;
  completed_at: string | null;
  created_at: string;
};

const task = (id: string, status: T['status'], over: Partial<T> = {}): T => ({
  id,
  status,
  due_at: null,
  completed_at: status === 'done' ? `2026-10-1${id}T10:00:00.000Z` : null,
  created_at: `2026-10-0${id}T10:00:00.000Z`,
  ...over,
});

const shape = (rows: BoardRow<T>[]) =>
  rows.map((r) =>
    r.kind === 'head'
      ? `${r.group}:${r.count}${r.open ? '' : '>'}`
      : r.kind === 'task'
        ? r.task.id
        : 'more',
  );

const base = {
  held: new Map<string, T>(),
  doneCount: 0,
  doneOpen: false,
  hasMore: false,
  searching: false,
};

// S-HOME-03 `task-board`: ĐANG LÀM / CẦN LÀM / XONG, Xong folded; empty groups hidden.
describe('boardRows', () => {
  it('three groups, Xong folded with its count', () => {
    const tasks = [task('1', 'todo'), task('2', 'doing'), task('3', 'done')];
    expect(shape(boardRows({ ...base, tasks, doneCount: 1 }))).toEqual([
      'doing:1',
      '2',
      'todo:1',
      '1',
      'done:1>',
    ]);
  });

  it('an empty group is hidden', () => {
    expect(shape(boardRows({ ...base, tasks: [task('1', 'todo')] }))).toEqual([
      'todo:1',
      '1',
    ]);
  });

  it('Xong open: newest done first, "Xem thêm" while more pages wait', () => {
    const tasks = [task('3', 'done'), task('4', 'done')];
    expect(
      shape(
        boardRows({
          ...base,
          tasks,
          doneOpen: true,
          hasMore: true,
          doneCount: 64,
        }),
      ),
    ).toEqual(['done:64', '4', '3', 'more']);
  });

  it('searching: Xong open, no "Xem thêm" fold', () => {
    const tasks = [task('1', 'todo'), task('3', 'done')];
    expect(
      shape(boardRows({ ...base, tasks, searching: true, doneCount: 1 })),
    ).toEqual(['todo:1', '1', 'done:1', '3']);
  });

  // C-12: the row changes group only when the toast hides.
  it('a task changed a moment ago stays where it was, drawn as it is now', () => {
    const before = task('1', 'todo');
    const now = task('1', 'done');
    const rows = boardRows({
      ...base,
      tasks: [now, task('2', 'todo', { due_at: '2026-10-20T00:00:00.000Z' })],
      held: new Map([['1', before]]),
    });
    expect(shape(rows)).toEqual(['todo:2', '2', '1']);
    const row = rows.find((r) => r.kind === 'task' && r.task.id === '1');
    expect(row).toMatchObject({ task: { status: 'done' } });
  });
});

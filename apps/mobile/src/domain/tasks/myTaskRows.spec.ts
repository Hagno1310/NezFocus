import { describe, expect, it } from 'vitest';
import { allDone, myTaskRows, taskServers } from './myTaskRows';

const TZ = 'Asia/Ho_Chi_Minh';
// Spec 05 sample day: Sunday 18/10/2026, 20:12 (UTC+7).
const NOW = Date.parse('2026-10-18T13:12:00Z');

type T = {
  id: string;
  status: 'todo' | 'doing' | 'done';
  due_at: string | null;
  completed_at: string | null;
  created_at: string;
};
const task = (id: string, over: Partial<T> = {}): T => ({
  id,
  status: 'todo',
  due_at: null,
  completed_at: null,
  created_at: '2026-10-10T00:00:00Z',
  ...over,
});

const LATE = task('1', { due_at: '2026-10-16T16:59:00Z', status: 'doing' });
const TODAY = task('2', { due_at: '2026-10-18T14:00:00Z' });
const FRIDAY = task('3', { due_at: '2026-10-23T16:59:00Z' });
const LATER = task('4', { due_at: '2026-11-05T16:59:00Z' });
const NO_DUE = task('5');
const DONE = task('6', {
  status: 'done',
  completed_at: '2026-10-17T15:05:00Z',
});
const ALL = [NO_DUE, LATER, DONE, FRIDAY, TODAY, LATE];

const rows = (over: Partial<Parameters<typeof myTaskRows<T>>[0]> = {}) =>
  myTaskRows<T>({
    tasks: ALL,
    held: new Map(),
    groupNow: NOW,
    timeZone: TZ,
    doneCount: 1,
    doneOpen: false,
    hasMore: false,
    searching: false,
    ...over,
  });
const shape = (r: ReturnType<typeof rows>) =>
  r.map((x) =>
    x.kind === 'head'
      ? `${x.group}:${x.count}${x.open ? '' : ' folded'}`
      : x.kind === 'task'
        ? x.task.id
        : 'more',
  );

describe('myTaskRows (S-TASK-01 `default`)', () => {
  it('groups by deadline, Đã xong last and folded', () => {
    expect(shape(rows())).toEqual([
      'overdue:1',
      '1',
      'today:1',
      '2',
      'next7Days:1',
      '3',
      'later:1',
      '4',
      'noDue:1',
      '5',
      'done:1 folded',
    ]);
  });

  it('Đã xong open: newest done first, "Xem thêm" when more are left; the count is all of them', () => {
    expect(
      shape(rows({ doneOpen: true, hasMore: true, doneCount: 64 })).slice(-3),
    ).toEqual(['done:64', '6', 'more']);
  });

  it('a row just marked done stays in its group while held, drawn as it is now', () => {
    const doneToday = { ...TODAY, status: 'done' as const };
    const r = rows({
      tasks: ALL.map((t) => (t.id === '2' ? doneToday : t)),
      held: new Map([['2', TODAY]]),
    });
    expect(shape(r).slice(2, 4)).toEqual(['today:1', '2']);
    expect(r[3]).toEqual({ kind: 'task', task: doneToday });
  });

  it('groups by the moment of the last load, not the clock (05 › qua mốc hạn)', () => {
    const later = Date.parse('2026-10-18T14:30:00Z'); // after TODAY's 21:00
    expect(shape(rows({ groupNow: later })).slice(0, 4)).toEqual([
      'overdue:2',
      '1',
      '2',
      'next7Days:1',
    ]);
  });

  it('a search groups as the Task Board, Xong open', () => {
    expect(shape(rows({ searching: true }))).toEqual([
      'doing:1',
      '1',
      'todo:4',
      '2',
      '3',
      '4',
      '5',
      'done:1',
      '6',
    ]);
  });
});

describe('allDone (`all-done`)', () => {
  it('only Đã xong left', () => {
    expect(allDone(rows({ tasks: [DONE] }))).toBe(true);
    expect(allDone(rows())).toBe(false);
    expect(allDone(rows({ tasks: [] }))).toBe(false);
  });
});

describe('taskServers (chip lọc)', () => {
  it('each server once, in the rail order', () => {
    expect(
      taskServers(
        [
          { server_id: 'b', server_name: 'Nhóm đồ án Mobile' },
          { server_id: 'a', server_name: 'Ôn thi Giải tích 2' },
          { server_id: 'b', server_name: 'Nhóm đồ án Mobile' },
        ],
        ['a', 'b'],
      ),
    ).toEqual([
      { id: 'a', name: 'Ôn thi Giải tích 2' },
      { id: 'b', name: 'Nhóm đồ án Mobile' },
    ]);
  });
});

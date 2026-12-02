import { describe, expect, it } from 'vitest';
import {
  groupBoardTasks,
  groupMyTasks,
  myTasksBadge,
  type GroupableTask,
} from './task-groups.js';

// Spec 05 sample: Chủ Nhật 18/10/2026, 20:12 in Asia/Ho_Chi_Minh (UTC+7).
const TZ = 'Asia/Ho_Chi_Minh';
const NOW = Date.parse('2026-10-18T20:12:00+07:00');
const at = (local: string) => new Date(`${local}+07:00`).toISOString();

let seq = 0;
const task = (
  over: Partial<GroupableTask> & { id?: string },
): GroupableTask => {
  seq += 1;
  return {
    id: over.id ?? String(seq),
    status: 'todo',
    due_at: null,
    completed_at: null,
    created_at: at('2026-10-10T08:00:00'),
    ...over,
  };
};
const ids = (list: GroupableTask[]) => list.map((t) => t.id);

describe('groupMyTasks (REQ-STUDY-08, spec 05 › Thứ tự trong nhóm)', () => {
  it('puts each unfinished task in one group by its deadline', () => {
    const g = groupMyTasks(
      [
        task({ id: 'late', due_at: at('2026-10-16T23:59:00') }),
        task({ id: 'lateToday', due_at: at('2026-10-18T19:00:00') }),
        task({ id: 'today', due_at: at('2026-10-18T21:00:00') }),
        task({ id: 'tomorrow', due_at: at('2026-10-19T08:00:00') }),
        task({ id: 'day7', due_at: at('2026-10-25T23:59:00') }),
        task({ id: 'day8', due_at: at('2026-10-26T00:00:00') }),
        task({ id: 'none' }),
      ],
      NOW,
      TZ,
    );
    expect(ids(g.overdue)).toEqual(['late', 'lateToday']);
    expect(ids(g.today)).toEqual(['today']);
    expect(ids(g.next7Days)).toEqual(['tomorrow', 'day7']);
    expect(ids(g.later)).toEqual(['day8']);
    expect(ids(g.noDue)).toEqual(['none']);
  });

  it('sorts every group by deadline ascending, overdue too (longest late first)', () => {
    const g = groupMyTasks(
      [
        task({ id: 'b', due_at: at('2026-10-16T23:59:00') }),
        task({ id: 'a', due_at: at('2026-10-11T23:59:00') }),
        task({ id: 'd', due_at: at('2026-10-18T23:00:00') }),
        task({ id: 'c', due_at: at('2026-10-18T21:00:00') }),
      ],
      NOW,
      TZ,
    );
    expect(ids(g.overdue)).toEqual(['a', 'b']);
    expect(ids(g.today)).toEqual(['c', 'd']);
  });

  it('breaks a tie on deadline with the one created first', () => {
    const due = at('2026-10-23T23:59:00');
    const g = groupMyTasks(
      [
        task({ id: 'new', due_at: due, created_at: at('2026-10-15T10:00:00') }),
        task({ id: 'old', due_at: due, created_at: at('2026-10-14T10:00:00') }),
      ],
      NOW,
      TZ,
    );
    expect(ids(g.next7Days)).toEqual(['old', 'new']);
  });

  it('orders tasks without a deadline by creation, oldest first', () => {
    const g = groupMyTasks(
      [
        task({ id: 'new', created_at: at('2026-10-17T10:00:00') }),
        task({ id: 'old', created_at: at('2026-10-12T10:00:00') }),
      ],
      NOW,
      TZ,
    );
    expect(ids(g.noDue)).toEqual(['old', 'new']);
  });

  it('keeps done tasks apart, newest done first, never overdue', () => {
    const g = groupMyTasks(
      [
        task({
          id: 'early',
          status: 'done',
          due_at: at('2026-10-15T23:59:00'),
          completed_at: at('2026-10-15T21:40:00'),
        }),
        task({
          id: 'late',
          status: 'done',
          completed_at: at('2026-10-17T22:05:00'),
        }),
      ],
      NOW,
      TZ,
    );
    expect(ids(g.done)).toEqual(['late', 'early']);
    expect(g.overdue).toEqual([]);
  });

  it('counts the days in the user time zone, not UTC', () => {
    // 01:00 on the 19th in Hà Nội is still the 18th in UTC: tomorrow, not today.
    const g = groupMyTasks(
      [task({ id: 'x', due_at: at('2026-10-19T01:00:00') })],
      NOW,
      TZ,
    );
    expect(ids(g.next7Days)).toEqual(['x']);
  });

  it('badges overdue + today (spec 05 sample = 3)', () => {
    const g = groupMyTasks(
      [
        task({ due_at: at('2026-10-16T23:59:00'), status: 'doing' }),
        task({ due_at: at('2026-10-18T21:00:00') }),
        task({ due_at: at('2026-10-18T23:00:00') }),
        task({ due_at: at('2026-10-23T23:59:00') }),
        task({}),
        task({ status: 'done', completed_at: at('2026-10-17T22:05:00') }),
      ],
      NOW,
      TZ,
    );
    expect(myTasksBadge(g)).toBe(3);
  });
});

describe('groupBoardTasks (REQ-STUDY-06, S-HOME-03 task-board)', () => {
  it('splits by status; deadline ascending, no deadline last, tie by creation', () => {
    const g = groupBoardTasks([
      task({ id: 'none', created_at: at('2026-10-01T08:00:00') }),
      task({ id: 'fri', due_at: at('2026-10-23T23:59:00') }),
      task({ id: 'today', due_at: at('2026-10-18T21:00:00') }),
      task({ id: 'doing', status: 'doing', due_at: at('2026-10-16T23:59:00') }),
      task({
        id: 'done',
        status: 'done',
        completed_at: at('2026-10-17T22:05:00'),
      }),
    ]);
    expect(ids(g.doing)).toEqual(['doing']);
    expect(ids(g.todo)).toEqual(['today', 'fri', 'none']);
    expect(ids(g.done)).toEqual(['done']);
  });
});

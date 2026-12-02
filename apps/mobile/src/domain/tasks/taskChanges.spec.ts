import type { Task } from '@nezfocus/shared';
import { describe, expect, it, vi } from 'vitest';
import {
  addAssignees,
  dueChanged,
  saveTask,
  withStatus,
  type TaskWrites,
} from './taskChanges';

const person = (id: string) => ({
  id,
  username: id,
  display_name: null,
  avatar: null,
  can_view: true,
  added_at: '2026-10-10T00:00:00Z',
  left_server: false,
});
const OLD: Task = {
  id: '9',
  channel_id: '2',
  channel_name: 'chung',
  server_id: '1',
  server_name: 'Ôn thi Giải tích 2',
  title: 'Giải đề 2023',
  description: null,
  status: 'todo',
  due_at: '2026-10-16T16:59:00Z',
  completed_at: null,
  creator: person('a'),
  assignees: [person('a'), person('b')],
  created_at: '2026-10-10T00:00:00Z',
  updated_at: '2026-10-10T00:00:00Z',
};

const fakeRepo = () => {
  const repo = {
    create: vi.fn((_c: string, body: { title: string }) =>
      Promise.resolve({ ...OLD, id: '10', title: body.title }),
    ),
    update: vi.fn(() => Promise.resolve(OLD)),
    assign: vi.fn((_t: string, id: string) =>
      Promise.resolve({ ...OLD, assignees: [...OLD.assignees, person(id)] }),
    ),
    unassign: vi.fn(() => Promise.resolve(OLD)),
  } satisfies TaskWrites;
  return repo;
};

const form = (over: Partial<Parameters<typeof saveTask>[3]> = {}) => ({
  title: OLD.title,
  description: '',
  due_at: '2026-10-16T23:59:00+07:00',
  assignee_ids: ['a', 'b'],
  ...over,
});

describe('saveTask (S-TASK-03)', () => {
  it('creates when there is no task yet', async () => {
    const repo = fakeRepo();
    const saved = await saveTask(repo, '2', undefined, form());
    expect(repo.create).toHaveBeenCalledWith('2', form());
    expect(saved.id).toBe('10');
  });

  it('an overdue task saved with the same deadline: no due_at sent (DEC-42)', async () => {
    const repo = fakeRepo();
    await saveTask(repo, '2', OLD, form({ title: 'Giải đề 2024' }));
    expect(repo.update).toHaveBeenCalledWith('9', { title: 'Giải đề 2024' });
  });

  it('nothing changed: no request', async () => {
    const repo = fakeRepo();
    expect(await saveTask(repo, '2', OLD, form())).toBe(OLD);
    expect(repo.update).not.toHaveBeenCalled();
    expect(repo.assign).not.toHaveBeenCalled();
  });

  it('adds and removes only the people who changed', async () => {
    const repo = fakeRepo();
    await saveTask(repo, '2', OLD, form({ assignee_ids: ['a', 'c'] }));
    expect(repo.assign.mock.calls).toEqual([['9', 'c']]);
    expect(repo.unassign.mock.calls).toEqual([['9', 'b']]);
  });
});

describe('dueChanged', () => {
  it('compares moments, not strings', () => {
    expect(dueChanged(OLD, '2026-10-16T23:59:00+07:00')).toBe(false);
    expect(dueChanged(OLD, null)).toBe(true);
    expect(dueChanged(undefined, null)).toBe(true);
  });
});

describe('addAssignees (S-TASK-02 "Thêm người")', () => {
  it('assigns only the new ones; null when none', async () => {
    const repo = fakeRepo();
    expect(await addAssignees(repo, OLD, ['a', 'b'])).toBeNull();
    const saved = await addAssignees(repo, OLD, ['b', 'c']);
    expect(repo.assign.mock.calls).toEqual([['9', 'c']]);
    expect(saved?.assignees.map((a) => a.id)).toEqual(['a', 'b', 'c']);
  });
});

describe('withStatus (SRS 8.4.4)', () => {
  it('completed_at set entering done, kept while done, cleared leaving it', () => {
    const done = withStatus(OLD, 'done');
    expect(done.completed_at).not.toBeNull();
    expect(withStatus(done, 'done').completed_at).toBe(done.completed_at);
    expect(withStatus(done, 'doing').completed_at).toBeNull();
  });
});

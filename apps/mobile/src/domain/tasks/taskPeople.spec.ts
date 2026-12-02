import { Permission, type ServerMember } from '@nezfocus/shared';
import { describe, expect, it } from 'vitest';
import { meFirst, pickableMembers, taskAbilities } from './taskPeople';

const member = (
  id: string,
  display_name: string | null,
  username: string | null = display_name && `${display_name.toLowerCase()}.x`,
): ServerMember => ({
  user: { id, username, display_name, avatar: null },
  role_ids: [],
  joined_at: '2026-10-01T00:00:00.000Z',
  timeout_until: null,
  timeout_reason: null,
});

describe('meFirst (C-12: An always first)', () => {
  it('moves me to the front, others keep their order', () => {
    expect(meFirst([{ id: '2' }, { id: '3' }, { id: '1' }], '1')).toEqual([
      { id: '1' },
      { id: '2' },
      { id: '3' },
    ]);
  });
});

// S-TASK-03 `assignee-picker`: "Tôi (An)" first, then who views the channel by name; an account
// waiting for deletion is hidden (its name reads null); search without accents.
describe('pickableMembers', () => {
  const list = [
    member('1', 'An'),
    member('2', 'Bình'),
    member('3', 'Chi'),
    member('4', null, null),
    member('5', 'Đức'),
  ];

  it('me first, then the server order, the deleting account hidden', () => {
    expect(pickableMembers(list, '3', '').map((m) => m.user.id)).toEqual([
      '3',
      '1',
      '2',
      '5',
    ]);
  });

  it('search ignores accents and case, by name or username', () => {
    expect(pickableMembers(list, '1', 'binh').map((m) => m.user.id)).toEqual([
      '2',
    ]);
    expect(pickableMembers(list, '1', 'duc').map((m) => m.user.id)).toEqual([
      '5',
    ]);
    expect(pickableMembers(list, '1', 'chi.x').map((m) => m.user.id)).toEqual([
      '3',
    ]);
  });
});

// REQ-STUDY-06 AC4 / AC9, C-12 "Nhấn giữ hàng": only what the viewer may do.
describe('taskAbilities', () => {
  const task = {
    creator: { id: '2' },
    assignees: [{ id: '3' }],
  };
  const none = 0n;
  const manage = Permission.MANAGE_TASKS;

  it('creator: status, edit, delete', () => {
    expect(taskAbilities(task, '2', none)).toEqual({
      status: true,
      edit: true,
      remove: true,
    });
  });

  it('assignee: status only', () => {
    expect(taskAbilities(task, '3', none)).toEqual({
      status: true,
      edit: false,
      remove: false,
    });
  });

  it('MANAGE_TASKS: everything', () => {
    expect(taskAbilities(task, '9', manage)).toEqual({
      status: true,
      edit: true,
      remove: true,
    });
  });

  it('anyone else: nothing but copying the link', () => {
    expect(taskAbilities(task, '9', none)).toEqual({
      status: false,
      edit: false,
      remove: false,
    });
  });
});

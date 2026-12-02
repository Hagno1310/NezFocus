import { describe, expect, it } from 'vitest';
import {
  canAddAssignee,
  canChangeStatus,
  canEditTask,
  canRemoveAssignee,
  type TaskActor,
} from './task-rules.js';

const viewer: TaskActor = {
  isCreator: false,
  isAssignee: false,
  manageTasks: false,
};
const creator = { ...viewer, isCreator: true };
const assignee = { ...viewer, isAssignee: true };
const manager = { ...viewer, manageTasks: true };

describe('task rules (REQ-STUDY-06 › Quyền, SRS 8.4.4)', () => {
  it('edits and deletes: creator or MANAGE_TASKS', () => {
    expect([creator, manager, assignee, viewer].map(canEditTask)).toEqual([
      true,
      true,
      false,
      false,
    ]);
  });

  it('AC4 (âm): a member neither creator nor assignee nor manager cannot change the status', () => {
    expect([creator, assignee, manager, viewer].map(canChangeStatus)).toEqual([
      true,
      true,
      true,
      false,
    ]);
  });

  it('AC10: anyone viewing the channel takes the task ("Tôi làm")', () => {
    expect(canAddAssignee(viewer, true)).toBe(true);
    expect(canAddAssignee(viewer, false)).toBe(false);
    expect(canAddAssignee(assignee, false)).toBe(true);
  });

  it('AC9: an assignee withdraws but cannot remove another one', () => {
    expect(canRemoveAssignee(assignee, true)).toBe(true);
    expect(canRemoveAssignee(assignee, false)).toBe(false);
    expect(canRemoveAssignee(creator, false)).toBe(true);
    expect(canRemoveAssignee(manager, false)).toBe(true);
  });
});

import { ErrorCode } from '@nezfocus/shared';
import { describe, expect, it } from 'vitest';
import { ApiError } from '../../data/api/client';
import { taskFailure } from './taskFailure';

const err = (code: number, status = 400) =>
  new ApiError(status, { code, message: 'x' });

describe('taskFailure (S-TASK-03, C-12)', () => {
  it.each([
    [ErrorCode.InvalidTaskAssignee, 'invalid-assignee'],
    [ErrorCode.CannotMessageUser, 'invalid-assignee'], // waiting for deletion (40303)
    [ErrorCode.InvalidTaskDueDate, 'past-due'],
    [ErrorCode.MaxOpenTasksReached, 'max-open'],
    [ErrorCode.Forbidden, 'forbidden'],
    [ErrorCode.NotFound, 'gone'],
    [ErrorCode.ValidationError, 'failed'],
  ])('%i → %s', (code, kind) => {
    expect(taskFailure(err(code))).toBe(kind);
  });

  it('no answer at all → offline', () => {
    expect(taskFailure(new TypeError('Network request failed'))).toBe(
      'offline',
    );
  });
});

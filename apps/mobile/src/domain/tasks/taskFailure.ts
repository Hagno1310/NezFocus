import { ErrorCode } from '@nezfocus/shared';
import { asApiError } from '../auth/authFlow';

export type TaskFailure =
  | 'invalid-assignee' // 40016; 40303 too — the picker hides who waits for deletion
  | 'past-due' // 40017 (DEC-42)
  | 'max-open' // 40018: 500 open tasks in the channel
  | 'forbidden' // 40302: a permission gone, or the Task Board just turned off (AC6)
  | 'gone' // 40401: the task or the board is no longer there
  | 'offline'
  | 'failed';

// SRS 5.3 Task error codes as the task screens tell them (S-TASK-03, C-12, 05 › Edge case).
export function taskFailure(err: unknown): TaskFailure {
  const e = asApiError(err);
  if (!e) return 'offline';
  switch (e.code) {
    case ErrorCode.InvalidTaskAssignee:
    case ErrorCode.CannotMessageUser:
      return 'invalid-assignee';
    case ErrorCode.InvalidTaskDueDate:
      return 'past-due';
    case ErrorCode.MaxOpenTasksReached:
      return 'max-open';
    case ErrorCode.Forbidden:
      return 'forbidden';
    case ErrorCode.NotFound:
      return 'gone';
    default:
      return 'failed';
  }
}

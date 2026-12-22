import { ErrorCode } from '@nezfocus/shared';
import { asApiError } from '../auth/authFlow';

export type StartFailure =
  | 'conflict' // 40903: someone started first; useStartRoomSession handles it
  | 'forbidden' // 40302: permission gone, or Focus control just turned off
  | 'gone' // 40401: the channel is no longer there
  | 'failed'; // no answer, 5xx, anything else

// S-ROOM-03 `error` / `lost-access` / `gone` (#297): how the Start sheet tells a failed Start.
export function startFailure(err: unknown): StartFailure {
  const e = asApiError(err);
  if (!e) return 'failed';
  switch (e.code) {
    case ErrorCode.FocusSessionAlreadyActive:
      return 'conflict';
    case ErrorCode.Forbidden:
      return 'forbidden';
    case ErrorCode.NotFound:
      return 'gone';
    default:
      return 'failed';
  }
}

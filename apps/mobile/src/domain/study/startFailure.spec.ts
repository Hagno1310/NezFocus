import { ErrorCode } from '@nezfocus/shared';
import { describe, expect, it } from 'vitest';
import { ApiError } from '../../data/api/client';
import { startFailure } from './startFailure';

const err = (code: number, status = 400) =>
  new ApiError(status, { code, message: 'x' });

describe('startFailure (S-ROOM-03, REQ-STUDY-01, #297)', () => {
  it.each([
    [ErrorCode.FocusSessionAlreadyActive, 'conflict'],
    [ErrorCode.Forbidden, 'forbidden'],
    [ErrorCode.NotFound, 'gone'],
    [ErrorCode.ValidationError, 'failed'],
    [ErrorCode.InternalError, 'failed'],
  ])('%i → %s', (code, kind) => {
    expect(startFailure(err(code))).toBe(kind);
  });

  it('no answer at all → failed (sheet stays, retry)', () => {
    expect(startFailure(new TypeError('Network request failed'))).toBe(
      'failed',
    );
  });
});

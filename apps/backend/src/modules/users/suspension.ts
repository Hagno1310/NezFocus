import type { SuspensionDuration } from '@nezfocus/shared';
import type { Suspension } from '../../common/app-error.js';
import type { UserRow } from './users.schema.js';

const DAY_MS = 24 * 60 * 60_000;
const DAYS = { '1d': 1, '7d': 7, '30d': 30 } as const;

type Locked = Pick<
  UserRow,
  'suspendedAt' | 'suspendedUntil' | 'suspensionReason' | 'suspensionMessage'
>;

// REQ-SAFE-02 AC9: counted from the moment of confirming; null = permanent.
export const suspensionEnd = (
  duration: SuspensionDuration,
  now: Date,
): Date | null =>
  duration === 'permanent'
    ? null
    : new Date(now.getTime() + DAYS[duration] * DAY_MS);

// CR-29: suspended_at without suspended_until is permanent; a lock past its end is over.
export const isSuspended = (
  u: Pick<Locked, 'suspendedAt' | 'suspendedUntil'>,
  now: Date,
) => !!u.suspendedAt && (!u.suspendedUntil || u.suspendedUntil > now);

export const suspensionOf = (u: Locked, now: Date): Suspension | null =>
  isSuspended(u, now)
    ? {
        until: u.suspendedUntil,
        reason: u.suspensionReason,
        message: u.suspensionMessage,
      }
    : null;

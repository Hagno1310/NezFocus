import { z } from 'zod';
import type { Locale } from '../auth/auth.contract.js';
import { SnowflakeId } from '../snowflake.js';

// Paths are relative to /api/v1 (SRS 5.3 Call). DM 1-1 only; group calls are v1.x (DMVC-02).
export const CallRoutes = {
  // REQ-DMVC-01 · POST CreateCallRequest → 201 Call · 40303 (blocked, DM-02 not met), 40401
  // (not my DM). The callee is busy → 201 with status `missed`, end_reason `busy` (AC4). The
  // callee already rings me in this DM → 200, that call accepted (uq_call_active_per_channel).
  create: '/channels/:id/calls',
  // POST → Call. 40401: not ringing me / not my call, or already over (the Call the app
  // holds then waits for CALL_DELETE).
  accept: '/calls/:id/accept', // callee, while ringing
  decline: '/calls/:id/decline', // callee, while ringing
  end: '/calls/:id/end', // either side: cancel while ringing (caller), hang up while active
} as const;

// SRS 8.4.1.
export const CallStatus = z.enum([
  'ringing',
  'active',
  'ended',
  'missed',
  'declined',
  'failed',
]);
export type CallStatus = z.infer<typeof CallStatus>;

// SRS 8.2 call_sessions.end_reason (CR-28 #49): tells the `missed` ones apart.
export const CallEndReason = z.enum([
  'no_answer', // missed: 45 s, nobody answered (DMVC-03 AC1)
  'caller_cancelled', // missed
  'busy', // missed at once (DMVC-01 AC4)
  'declined',
  'failed', // answered, no media after 15 s (DMVC-01 AC6)
  'hangup', // ended; also the 30 s of `reconnecting` running out (call-dropped)
  'blocked', // ended: one side blocked the other while active (FRIEND-03)
]);
export type CallEndReason = z.infer<typeof CallEndReason>;

// The seconds limits of 8.4.1 and S-CALL-01, shared so app and backend count the same.
export const CALL_RING_SECONDS = 45;
export const CALL_MEDIA_SECONDS = 15;
export const CALL_RECONNECT_SECONDS = 30;

export const CreateCallRequest = z.object({
  has_video: z.boolean().default(false), // the type at the start; cameras toggle freely after
});
export type CreateCallRequest = z.input<typeof CreateCallRequest>;

export const Call = z.object({
  id: SnowflakeId,
  channel_id: SnowflakeId,
  caller_id: SnowflakeId, // call_sessions.initiator_id
  callee_id: SnowflakeId,
  has_video: z.boolean(),
  status: CallStatus,
  end_reason: CallEndReason.nullable(), // null while ringing / active
  started_at: z.iso.datetime(),
  accepted_at: z.iso.datetime().nullable(), // call_sessions.answered_at
  ended_at: z.iso.datetime().nullable(),
});
export type Call = z.infer<typeof Call>;

// messages.type = 3 (8.2.1), author = the caller. Parameters only, worded by callLine.
export const CallSystemData = z.object({
  call_id: SnowflakeId,
  caller_id: SnowflakeId,
  has_video: z.boolean(),
  status: z.enum(['ended', 'missed', 'declined', 'failed']),
  end_reason: CallEndReason,
  duration_seconds: z.number().int().nonnegative().nullable(), // from accept; null if never answered
});
export type CallSystemData = z.infer<typeof CallSystemData>;

// Spec 09 › Thời gian: "dưới 1 phút" · "12 phút" · from 60 minutes "1 giờ 2 phút".
export function callDuration(seconds: number, locale: Locale): string {
  const minutes = Math.floor(seconds / 60);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (locale === 'en') {
    if (minutes < 1) return 'under 1 minute';
    const mins = `${m} minute${m === 1 ? '' : 's'}`;
    if (!h) return mins;
    const hours = `${h} hour${h === 1 ? '' : 's'}`;
    return m ? `${hours} ${mins}` : hours;
  }
  if (minutes < 1) return 'dưới 1 phút';
  if (!h) return `${m} phút`;
  return m ? `${h} giờ ${m} phút` : `${h} giờ`;
}

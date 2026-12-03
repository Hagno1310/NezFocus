import { EMAIL_CODE_RESEND_SECONDS, Email, ErrorCode } from '@nezfocus/shared';
import type { EndReason } from '../session/sessionStore';

// Spec 01: what each auth error means on screen. Errors are ApiError (data/api) or a fetch
// failure; only the API body fields are read so domain/ stays free of data/.
export type ApiErrorLike = {
  code: number;
  attempts_left?: number;
  retry_after?: number | null;
  errors?: Record<string, { code: string; message?: string }[]>;
  suspension?: Suspension;
};

// 01 S-AUTH-04 `suspended` (40308, REQ-SAFE-02 AC5): until null = permanent; never the reporter,
// the evidence or the admin.
export type Suspension = {
  until: string | null;
  reason: string | null;
  message: string | null;
};
export type SuspendedState = { kind: 'suspended'; suspension: Suspension };

export function suspendedState(err: unknown): SuspendedState | null {
  const e = asApiError(err);
  return e?.code === ErrorCode.AccountSuspended
    ? {
        kind: 'suspended',
        suspension: e.suspension ?? {
          until: null,
          reason: null,
          message: null,
        },
      }
    : null;
}

// "26/10/2026" in the phone's time zone; null = permanent.
export const suspendedUntilDay = (s: Suspension, timeZone: string) =>
  s.until
    ? new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        timeZone,
      }).format(Date.parse(s.until))
    : null;

export const asApiError = (err: unknown): ApiErrorLike | null =>
  typeof err === 'object' &&
  err !== null &&
  typeof (err as ApiErrorLike).code === 'number'
    ? (err as ApiErrorLike)
    : null;

export type SignInMode = 'otp' | 'password';

// Spec 01 › Dữ liệu nhất quán: mã OTP 6 số.
export const CODE_LENGTH = 6;

export function checkEmail(
  raw: string,
): { email: string } | { error: 'empty' | 'invalid' } {
  if (!raw.trim()) return { error: 'empty' };
  const parsed = Email.safeParse(raw);
  return parsed.success ? { email: parsed.data } : { error: 'invalid' };
}

export type SendCodeErrorState =
  | { kind: 'invalid-email' }
  // 10 codes today (AUTH-13 AC6); 3 resets an hour (AUTH-08 AC5)
  | { kind: 'rate-limited'; retryAfter: number | null }
  | { kind: 'wait'; seconds: number } // the 1-minute limit: just restart the countdown
  | { kind: 'network' }
  | { kind: 'other' };

export function sendCodeErrorState(err: unknown): SendCodeErrorState {
  const e = asApiError(err);
  if (!e) return { kind: 'network' };
  if (e.code === ErrorCode.ValidationError) return { kind: 'invalid-email' };
  if (e.code === ErrorCode.RateLimited) {
    // No Retry-After: assume the daily limit rather than pretend a code was sent.
    const seconds = e.retry_after;
    return seconds && seconds <= EMAIL_CODE_RESEND_SECONDS
      ? { kind: 'wait', seconds }
      : { kind: 'rate-limited', retryAfter: seconds ?? null };
  }
  return { kind: 'other' };
}

export type CodeErrorState =
  | { kind: 'code-wrong'; attemptsLeft: number }
  | { kind: 'too-many-attempts' }
  | { kind: 'code-expired' }
  | { kind: 'network' }
  | { kind: 'other' };

export function codeErrorState(err: unknown): CodeErrorState {
  const e = asApiError(err);
  if (!e) return { kind: 'network' };
  if (e.code === ErrorCode.VerificationCodeInvalid) {
    const attemptsLeft = e.attempts_left ?? 0;
    return attemptsLeft > 0
      ? { kind: 'code-wrong', attemptsLeft }
      : { kind: 'too-many-attempts' };
  }
  if (e.code === ErrorCode.TokenLinkInvalid) return { kind: 'code-expired' };
  return { kind: 'other' };
}

export type LoginErrorState =
  | SuspendedState
  | { kind: 'wrong-password' }
  | { kind: 'rate-limited'; until: number }
  | { kind: 'invalid-email' }
  | { kind: 'network' }
  | { kind: 'other' };

export function loginErrorState(err: unknown, now: number): LoginErrorState {
  const e = asApiError(err);
  if (!e) return { kind: 'network' };
  const suspended = suspendedState(e);
  if (suspended) return suspended;
  if (e.code === ErrorCode.InvalidCredentials)
    return { kind: 'wrong-password' };
  if (e.code === ErrorCode.ValidationError) return { kind: 'invalid-email' };
  if (e.code === ErrorCode.RateLimited)
    return { kind: 'rate-limited', until: now + (e.retry_after ?? 60) * 1000 };
  return { kind: 'other' };
}

// Whole seconds left, rounded down: a fresh 60 s wait reads "0:59" (spec 01: đếm ngược ≤ 0:59).
export const secondsLeft = (until: number, now: number) =>
  Math.max(0, Math.floor((until - now) / 1000));

export const countdownText = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

// The last code this device asked for; "Tiếp tục" with the same email before the
// minute is up goes straight to S-AUTH-03 without a new email (spec 01 › S-AUTH-02).
export type SentCode = { email: string; resendAt: number };

export const canReuseCode = (
  last: SentCode | null,
  email: string,
  now: number,
) => !!last && last.email === email && now < last.resendAt;

// Spec 01 › Phiên đăng nhập kết thúc: a password change opens the password mode.
export const signInModeAfterEnd = (
  reason: EndReason | null,
  remembered: SignInMode | null,
): SignInMode =>
  reason === 'password_reset' ? 'password' : (remembered ?? 'otp');

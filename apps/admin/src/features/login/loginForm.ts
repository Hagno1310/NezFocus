import { Email, ErrorCode, type AdminLoginRequest } from '@nezfocus/shared';
import { ApiError, NetworkError } from '../../data/api/client';

export type FieldErrors = { email?: string; password?: string };

// Spec W4 › field-error: checked here, no API call. The email is trimmed and lowercased
// (`admin_accounts.email` is stored lowercase); the password is sent as typed.
export function validateLogin(
  email: string,
  password: string,
): { errors: FieldErrors } | { request: AdminLoginRequest } {
  const errors: FieldErrors = {};
  const parsed = Email.safeParse(email);
  if (!email.trim()) errors.email = 'Nhập email.';
  else if (!parsed.success) errors.email = 'Email chưa đúng định dạng.';
  if (!password) errors.password = 'Nhập mật khẩu.';
  if (errors.email || errors.password || !parsed.success) return { errors };
  return { request: { email: parsed.data, password } };
}

// Spec W4 › D1: seconds below 90, minutes (rounded up) from there.
export function retryMessage(seconds: number): string {
  const wait =
    seconds < 90 ? `${seconds} giây` : `${Math.ceil(seconds / 60)} phút`;
  return `Bạn đã thử sai quá nhiều lần. Thử lại sau ${wait}.`;
}

export type LoginFailure =
  | { kind: 'rate-limited'; retryAfter: number }
  | {
      kind:
        | 'wrong-credentials'
        | 'account-disabled'
        | 'network-error'
        | 'server-error';
      message: string;
      // A wrong password is the typist's; a dead network is not (spec W4 › network-error).
      clearPassword: boolean;
    };

export function failureOf(error: unknown): LoginFailure {
  if (error instanceof NetworkError)
    return {
      kind: 'network-error',
      message: 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.',
      clearPassword: false,
    };
  const code = error instanceof ApiError ? error.code : undefined;
  if (code === ErrorCode.InvalidCredentials)
    return {
      kind: 'wrong-credentials',
      message: 'Email hoặc mật khẩu không đúng.',
      clearPassword: true,
    };
  if (code === ErrorCode.Forbidden)
    return {
      kind: 'account-disabled',
      message: 'Tài khoản quản trị này đã bị vô hiệu hóa.',
      clearPassword: true,
    };
  if (code === ErrorCode.RateLimited)
    return {
      kind: 'rate-limited',
      // REQ-AUTH-02: the backend always sends it; 10 minutes is the per-email wait.
      retryAfter: (error as ApiError).body?.retry_after ?? 600,
    };
  return {
    kind: 'server-error',
    message: 'Máy chủ đang gặp lỗi. Thử lại sau ít phút.',
    clearPassword: false,
  };
}

import { ErrorCode } from '@nezfocus/shared';
import { ApiError, NetworkError } from '../../data/api/client';
import { failureOf, retryMessage, validateLogin } from './loginForm';

describe('validateLogin (spec W4 › field-error)', () => {
  it('names each empty field', () => {
    expect(validateLogin(' ', '')).toEqual({
      errors: { email: 'Nhập email.', password: 'Nhập mật khẩu.' },
    });
  });

  it('says the email is malformed', () => {
    expect(validateLogin('hieupt1003@gmail', '')).toEqual({
      errors: {
        email: 'Email chưa đúng định dạng.',
        password: 'Nhập mật khẩu.',
      },
    });
  });

  it('trims and lowercases the email, keeps the password as typed', () => {
    expect(validateLogin('  HieuPT1003@Gmail.com ', ' pass ')).toEqual({
      request: { email: 'hieupt1003@gmail.com', password: ' pass ' },
    });
  });
});

describe('retryMessage (spec W4 › D1)', () => {
  it('counts in minutes from 90 seconds', () => {
    expect(retryMessage(2280)).toBe(
      'Bạn đã thử sai quá nhiều lần. Thử lại sau 38 phút.',
    );
    expect(retryMessage(91)).toBe(
      'Bạn đã thử sai quá nhiều lần. Thử lại sau 2 phút.',
    );
  });

  it('counts in seconds below 90', () => {
    expect(retryMessage(45)).toBe(
      'Bạn đã thử sai quá nhiều lần. Thử lại sau 45 giây.',
    );
  });
});

const apiError = (code: number, extra: object = {}) =>
  new ApiError(400, { code, message: 'x', ...extra });

describe('failureOf', () => {
  it('40102 → wrong credentials, password cleared', () => {
    expect(failureOf(apiError(ErrorCode.InvalidCredentials))).toEqual({
      kind: 'wrong-credentials',
      message: 'Email hoặc mật khẩu không đúng.',
      clearPassword: true,
    });
  });

  it('40302 → account disabled, password cleared (REQ-ADMIN-01 AC2)', () => {
    expect(failureOf(apiError(ErrorCode.Forbidden))).toEqual({
      kind: 'account-disabled',
      message: 'Tài khoản quản trị này đã bị vô hiệu hóa.',
      clearPassword: true,
    });
  });

  it('40029 → rate limited for retry_after seconds', () => {
    expect(
      failureOf(apiError(ErrorCode.RateLimited, { retry_after: 2280 })),
    ).toEqual({ kind: 'rate-limited', retryAfter: 2280 });
  });

  it('no answer → network error, password kept', () => {
    expect(failureOf(new NetworkError())).toEqual({
      kind: 'network-error',
      message: 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.',
      clearPassword: false,
    });
  });

  it('anything else → server error, password kept', () => {
    expect(failureOf(new ApiError(500, null))).toEqual({
      kind: 'server-error',
      message: 'Máy chủ đang gặp lỗi. Thử lại sau ít phút.',
      clearPassword: false,
    });
  });
});

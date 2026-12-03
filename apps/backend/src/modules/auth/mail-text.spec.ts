import { describe, expect, it } from 'vitest';
import { mailText, type Mail } from './mail-text.js';

const HCM = 'Asia/Ho_Chi_Minh';
// 21:47 on 18/10/2026 in Hồ Chí Minh City.
const AT = '2026-10-18T14:47:00.000Z';

const EVERY_MAIL: Mail[] = [
  { kind: 'sign_in_code', code: '482913' },
  { kind: 'password_reset_code', code: '482913' },
  {
    kind: 'new_device',
    email: 'an.nguyen@gmail.com',
    device: { name: 'Pixel 7', platform: 'android' },
    at: AT,
  },
  { kind: 'password_changed', email: 'an.nguyen@gmail.com', at: AT },
  {
    kind: 'server_removed',
    serverName: 'Soi kèo bóng đá',
    reason: 'scam',
    message: 'Server bán tài liệu giả.',
  },
];

describe('mailText (spec 01 › Email)', () => {
  it('REQ-AUTH-13: the sign-in code is in the subject, so Android can offer it', () => {
    const vi = mailText({ kind: 'sign_in_code', code: '482913' }, 'vi', HCM);
    expect(vi.subject).toBe('482913 là mã OTP NezFocus của bạn');
    expect(vi.text).toContain('Mã OTP của bạn: 482913');
    expect(vi.text).toContain('Mã có hiệu lực 15 phút.');

    const en = mailText({ kind: 'sign_in_code', code: '482913' }, 'en', HCM);
    expect(en.subject).toBe('482913 is your NezFocus code');
    expect(en.text).toContain('Your code: 482913');
  });

  it('REQ-AUTH-08: the reset code says it is for a new password', () => {
    const vi = mailText(
      { kind: 'password_reset_code', code: '482913' },
      'vi',
      HCM,
    );
    expect(vi.subject).toBe('482913 là mã đặt lại mật khẩu NezFocus');
    expect(vi.text).toContain('Mã đặt lại mật khẩu: 482913');
    expect(
      mailText({ kind: 'password_reset_code', code: '482913' }, 'en', HCM)
        .subject,
    ).toBe('482913 is your NezFocus password reset code');
  });

  it('REQ-AUTH-02: the new-device alert names the device and the time in the account time zone', () => {
    const vi = mailText(EVERY_MAIL[2], 'vi', HCM);
    expect(vi.subject).toBe(
      'Tài khoản NezFocus vừa đăng nhập trên thiết bị mới',
    );
    expect(vi.text).toContain('Thiết bị: Pixel 7 (Android)');
    expect(vi.text).toContain('Thời gian: 21:47 · 18/10/2026');

    const en = mailText(EVERY_MAIL[2], 'en', HCM);
    expect(en.text).toContain('Device: Pixel 7 (Android)');
    expect(en.text).toContain('Time: 21:47 · 18 Oct 2026');
  });

  it('a device without a name is called by its platform', () => {
    const mail: Mail = {
      kind: 'new_device',
      email: 'an.nguyen@gmail.com',
      device: { platform: 'android' },
      at: AT,
    };
    expect(mailText(mail, 'vi', HCM).text).toContain(
      'Thiết bị: Thiết bị Android',
    );
    expect(mailText(mail, 'en', HCM).text).toContain('Device: Android device');
  });

  it('REQ-AUTH-14: the password-changed notice gives the time and the way back in', () => {
    const vi = mailText(EVERY_MAIL[3], 'vi', HCM);
    expect(vi.subject).toBe('Mật khẩu NezFocus của bạn vừa được đổi');
    expect(vi.text).toContain(
      'Mật khẩu của tài khoản an.nguyen@gmail.com vừa được đổi lúc 21:47 · 18/10/2026.',
    );
    expect(vi.text).toContain('"Quên mật khẩu?"');
  });

  it('REQ-ADMIN-05: the server-removed email uses the inbox words and the reason label', () => {
    const vi = mailText(EVERY_MAIL[4], 'vi', HCM);
    expect(vi.subject).toBe('Server Soi kèo bóng đá đã bị gỡ');
    expect(vi.text).toContain(
      'Server Soi kèo bóng đá đã bị gỡ.\nLý do: Lừa đảo\nServer bán tài liệu giả.',
    );

    const en = mailText(
      { ...(EVERY_MAIL[4] as Mail), message: null } as Mail,
      'en',
      HCM,
    );
    expect(en.subject).toBe('Your server Soi kèo bóng đá was removed');
    expect(en.text).toContain(
      'Your server Soi kèo bóng đá was removed.\nReason: Scam\n\n',
    );
  });

  it.each(
    EVERY_MAIL.flatMap((m) => [
      [m.kind, 'vi', m] as const,
      [m.kind, 'en', m] as const,
    ]),
  )(
    'REQ-AUTH-13: %s (%s) carries no link and is signed by the team',
    (_, locale, mail) => {
      const { subject, text } = mailText(mail, locale, HCM);
      expect(`${subject}\n${text}`).not.toMatch(/:\/\/|www\./i);
      expect(text.trimEnd()).toMatch(
        locale === 'vi' ? /— Đội ngũ NezFocus$/ : /— The NezFocus team$/,
      );
    },
  );
});

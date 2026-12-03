import {
  EMAIL_CODE_TTL_SECONDS,
  type Locale,
  type ReportReason,
} from '@nezfocus/shared';

// Spec 01 › Email: every email of the account, plain text only (no HTML, no link).
export type Mail =
  | { kind: 'sign_in_code'; code: string }
  | { kind: 'password_reset_code'; code: string }
  | {
      kind: 'new_device';
      email: string;
      device: { name?: string; platform: string };
      at: string; // ISO
    }
  | { kind: 'password_changed'; email: string; at: string }
  | {
      kind: 'server_removed';
      serverName: string;
      reason: string; // ReportReason code
      message: string | null;
    };

export type MailText = { subject: string; text: string };

const MINUTES = EMAIL_CODE_TTL_SECONDS / 60;
const PLATFORM: Record<string, string> = { android: 'Android', ios: 'iOS' };
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

// The report form's labels (mobile i18n `report.reasons`), as the inbox shows them.
const REASON: Record<Locale, Record<ReportReason, string>> = {
  vi: {
    spam: 'Spam hoặc quảng cáo',
    cheating: 'Gian lận học tập',
    harassment: 'Quấy rối hoặc bắt nạt',
    sensitive: 'Nội dung nhạy cảm',
    scam: 'Lừa đảo',
    other: 'Khác',
    offensive_profile: 'Tên, ảnh hoặc giới thiệu phản cảm',
    impersonation: 'Mạo danh người khác',
  },
  en: {
    spam: 'Spam or advertising',
    cheating: 'Academic cheating',
    harassment: 'Harassment or bullying',
    sensitive: 'Sensitive content',
    scam: 'Scam',
    other: 'Other',
    offensive_profile: 'Offensive name, picture or bio',
    impersonation: 'Impersonating someone',
  },
};

// "21:47 · 18/10/2026" (vi) or "21:47 · 18 Oct 2026" (en), in the account's time zone.
function timeText(iso: string, locale: Locale, timeZone: string) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(new Date(iso))
      .map((part) => [part.type, part.value]),
  );
  const date =
    locale === 'vi'
      ? `${p.day}/${p.month}/${p.year}`
      : `${Number(p.day)} ${MONTHS[Number(p.month) - 1]} ${p.year}`;
  return `${p.hour}:${p.minute} · ${date}`;
}

const TEXT = {
  vi: {
    sign: '— Đội ngũ NezFocus',
    signInCode: (code: string): MailText => ({
      subject: `${code} là mã OTP NezFocus của bạn`,
      text: [
        `Mã OTP của bạn: ${code}`,
        `Nhập mã này trong app NezFocus để tiếp tục. Mã có hiệu lực ${MINUTES} phút. Đừng đưa mã này cho ai.`,
        'Không phải bạn yêu cầu? Bỏ qua email này, tài khoản của bạn vẫn an toàn.',
      ].join('\n\n'),
    }),
    resetCode: (code: string): MailText => ({
      subject: `${code} là mã đặt lại mật khẩu NezFocus`,
      text: [
        `Mã đặt lại mật khẩu: ${code}`,
        `Nhập mã này cùng mật khẩu mới trong app NezFocus. Mã có hiệu lực ${MINUTES} phút. Đừng đưa mã này cho ai.`,
        'Không phải bạn yêu cầu? Bỏ qua email này, mật khẩu của bạn không đổi.',
      ].join('\n\n'),
    }),
    device: (platform: string, name?: string) =>
      name ? `${name} (${platform})` : `Thiết bị ${platform}`,
    newDevice: (email: string, device: string, at: string): MailText => ({
      subject: 'Tài khoản NezFocus vừa đăng nhập trên thiết bị mới',
      text: [
        `Tài khoản ${email} vừa đăng nhập trên một thiết bị mới.`,
        `Thiết bị: ${device}\nThời gian: ${at}`,
        'Là bạn? Không cần làm gì thêm.\nKhông phải bạn? Mở app NezFocus › Cá nhân › Tài khoản và đổi mật khẩu ngay: mọi thiết bị khác sẽ bị đăng xuất.',
      ].join('\n\n'),
    }),
    passwordChanged: (email: string, at: string): MailText => ({
      subject: 'Mật khẩu NezFocus của bạn vừa được đổi',
      text: [
        `Mật khẩu của tài khoản ${email} vừa được đổi lúc ${at}. Các thiết bị khác đã bị đăng xuất.`,
        'Là bạn? Không cần làm gì thêm.\nKhông phải bạn? Mở app NezFocus, chọn "Quên mật khẩu?" ở màn đăng nhập để đặt lại mật khẩu bằng mã gửi tới email này.',
      ].join('\n\n'),
    }),
    serverRemoved: (name: string, reason: string, message: string | null) => ({
      subject: `Server ${name} đã bị gỡ`,
      text: [`Server ${name} đã bị gỡ.`, `Lý do: ${reason}`, message ?? '']
        .join('\n')
        .trimEnd(),
    }),
  },
  en: {
    sign: '— The NezFocus team',
    signInCode: (code: string): MailText => ({
      subject: `${code} is your NezFocus code`,
      text: [
        `Your code: ${code}`,
        `Enter this code in the NezFocus app to continue. It expires in ${MINUTES} minutes. Don't share it with anyone.`,
        "Didn't ask for it? Ignore this email; your account is still safe.",
      ].join('\n\n'),
    }),
    resetCode: (code: string): MailText => ({
      subject: `${code} is your NezFocus password reset code`,
      text: [
        `Password reset code: ${code}`,
        `Enter this code with your new password in the NezFocus app. It expires in ${MINUTES} minutes. Don't share it with anyone.`,
        "Didn't ask for it? Ignore this email; your password stays the same.",
      ].join('\n\n'),
    }),
    device: (platform: string, name?: string) =>
      name ? `${name} (${platform})` : `${platform} device`,
    newDevice: (email: string, device: string, at: string): MailText => ({
      subject: 'New sign-in to your NezFocus account',
      text: [
        `Your account ${email} just signed in on a new device.`,
        `Device: ${device}\nTime: ${at}`,
        "Was it you? Nothing else to do.\nWasn't you? Open the NezFocus app › Me › Account and change your password now: every other device will be signed out.",
      ].join('\n\n'),
    }),
    passwordChanged: (email: string, at: string): MailText => ({
      subject: 'Your NezFocus password was changed',
      text: [
        `The password of your account ${email} was changed at ${at}. Other devices have been signed out.`,
        'Was it you? Nothing else to do.\nWasn\'t you? Open the NezFocus app and choose "Forgot password?" on the sign-in screen to reset it with a code sent to this email.',
      ].join('\n\n'),
    }),
    serverRemoved: (name: string, reason: string, message: string | null) => ({
      subject: `Your server ${name} was removed`,
      text: [
        `Your server ${name} was removed.`,
        `Reason: ${reason}`,
        message ?? '',
      ]
        .join('\n')
        .trimEnd(),
    }),
  },
};

export function mailText(
  mail: Mail,
  locale: Locale,
  timeZone: string,
): MailText {
  const t = TEXT[locale];
  const body = ((): MailText => {
    switch (mail.kind) {
      case 'sign_in_code':
        return t.signInCode(mail.code);
      case 'password_reset_code':
        return t.resetCode(mail.code);
      case 'new_device': {
        const platform = PLATFORM[mail.device.platform] ?? mail.device.platform;
        return t.newDevice(
          mail.email,
          t.device(platform, mail.device.name),
          timeText(mail.at, locale, timeZone),
        );
      }
      case 'password_changed':
        return t.passwordChanged(
          mail.email,
          timeText(mail.at, locale, timeZone),
        );
      case 'server_removed':
        return t.serverRemoved(
          mail.serverName,
          REASON[locale][mail.reason as ReportReason] ?? mail.reason,
          mail.message,
        );
    }
  })();
  return { subject: body.subject, text: `${body.text}\n\n${t.sign}\n` };
}

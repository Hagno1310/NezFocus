import { AdminSessionEndReason } from '@nezfocus/shared';

// Why this tab was sent to sign-in, and whose email to fill (spec W4 › Phiên đăng nhập kết thúc).
// Module memory on purpose: a reload loses it, so the notice and the email go too (B5).
export type LoginNotice = { reason?: AdminSessionEndReason; email?: string };

let pending: LoginNotice = {};

export function setLoginNotice(rawReason: string | undefined, email?: string) {
  const parsed = AdminSessionEndReason.safeParse(rawReason);
  const reason = parsed.success ? parsed.data : undefined;
  // The machine may be shared: no email after signing out.
  pending = { reason, email: reason === 'signed_out' ? undefined : email };
}

export const readLoginNotice = (): LoginNotice => pending;

export function clearLoginNotice() {
  pending = {};
}

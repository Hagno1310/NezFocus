import { z } from 'zod';
import { Email } from '../auth/auth.contract.js';
import { SnowflakeId } from '../snowflake.js';

// Paths are relative to /api/v1 (SRS 5.3 Admin). Every /admin/* route takes only the
// `admin_session` cookie; a request carrying an app access token gets 40401 (REQ-ADMIN-01 AC5).
export const AdminAuthRoutes = {
  // REQ-ADMIN-01 · public · AdminSessionResponse + Set-Cookie · 40001, 40102, 40302 (disabled,
  // only with the right password), 40029 (Retry-After)
  login: '/admin/auth/login',
  // REQ-ADMIN-01 · cookie · 204 and the cookie cleared, also when the session already ended
  logout: '/admin/auth/logout',
  // REQ-ADMIN-01 · cookie · AdminSessionResponse · 40100 (+ reason)
  me: '/admin/auth/me',
} as const;

// SRS 5.3: HttpOnly, Secure, SameSite=Strict.
export const ADMIN_SESSION_COOKIE = 'admin_session';

// REQ-ADMIN-01 AC3: 12 hours from sign-in, never extended.
export const ADMIN_SESSION_HOURS = 12;

// SRS 8.2 `admin_accounts.display_name VARCHAR(64)`.
export const ADMIN_NAME_MAX = 64;

// REQ-ADMIN-01: `reason` of a 40100 on /admin/*; no reason when the cookie is missing or unknown.
// `expired` is derived from expires_at, the others come from admin_sessions.revoke_reason.
export const AdminSessionEndReason = z.enum([
  'expired',
  'password_reset',
  'disabled',
  'signed_out',
]);
export type AdminSessionEndReason = z.infer<typeof AdminSessionEndReason>;

export const AdminLoginRequest = z.object({
  email: Email,
  password: z.string().min(1).max(512), // bounds hashing cost
});
export type AdminLoginRequest = z.infer<typeof AdminLoginRequest>;

export const AdminProfile = z.object({
  id: SnowflakeId, // the web keeps a Decision draft only for the admin who wrote it
  email: z.string(),
  display_name: z.string(),
});
export type AdminProfile = z.infer<typeof AdminProfile>;

// POST /admin/auth/login and GET /admin/auth/me. The web schedules its sign-out at expires_at,
// corrected by the response's Date header (spec W4 B2).
export const AdminSessionResponse = z.object({
  admin: AdminProfile,
  expires_at: z.iso.datetime(),
});
export type AdminSessionResponse = z.infer<typeof AdminSessionResponse>;

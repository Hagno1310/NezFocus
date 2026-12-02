import { createHash, randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import {
  ADMIN_SESSION_HOURS,
  ErrorCode,
  type AdminLoginRequest,
  type AdminSessionEndReason,
  type AdminSessionResponse,
} from '@nezfocus/shared';
import { AppError } from '../../common/app-error.js';
import { Clock } from '../../common/clock.js';
import { LoginLimiter } from '../auth/login-limiter.js';
import {
  PasswordHasher,
  verifyAccountPassword,
} from '../auth/password-hasher.js';
import { AdminAccountsRepository } from './admin-accounts.repository.js';
import { AdminSessionsRepository } from './admin-sessions.repository.js';
import type { AdminAccountRow } from './admin.schema.js';

export type AdminContext = { adminId: bigint; session: AdminSessionResponse };

export const hashAdminToken = (token: string) =>
  createHash('sha256').update(token).digest();

// REQ-ADMIN-01: a 40100 the web turns into the right sentence on the sign-in page.
const sessionEnded = (reason?: AdminSessionEndReason) =>
  new AppError(
    ErrorCode.TokenInvalid,
    'Admin session ended',
    undefined,
    reason ? { reason } : {},
  );

const toResponse = (
  admin: AdminAccountRow,
  expiresAt: Date,
): AdminSessionResponse => ({
  admin: {
    id: admin.id.toString(),
    email: admin.email,
    display_name: admin.displayName,
  },
  expires_at: expiresAt.toISOString(),
});

@Injectable()
export class AdminAuthService {
  constructor(
    private readonly accounts: AdminAccountsRepository,
    private readonly sessions: AdminSessionsRepository,
    private readonly hasher: PasswordHasher,
    private readonly limiter: LoginLimiter,
    private readonly clock: Clock,
  ) {}

  // REQ-ADMIN-01, wrong-password limits as REQ-AUTH-02 (own counters: app sign-ins do not use
  // up the admin's). Returns the raw cookie token, which is never stored.
  async login(
    body: AdminLoginRequest,
    ip: string,
  ): Promise<{ token: string; session: AdminSessionResponse }> {
    const attempt = await this.limiter.begin('admin-login', body.email, ip);
    const admin = await this.accounts.findByEmail(body.email);
    const valid = await verifyAccountPassword(
      this.hasher,
      admin?.passwordHash,
      body.password,
    );
    // AC1: a user account's email and password are just wrong credentials here.
    if (!admin || !valid) {
      await attempt.failed();
      throw new AppError(
        ErrorCode.InvalidCredentials,
        'Wrong email or password',
      );
    }
    await attempt.succeeded();
    // AC2: disabled is only told to someone who knows the password.
    if (admin.disabledAt)
      throw new AppError(ErrorCode.Forbidden, 'Admin account disabled');

    const now = this.clock.now();
    const expiresAt = new Date(now.getTime() + ADMIN_SESSION_HOURS * 3_600_000);
    const token = randomBytes(32).toString('base64url');
    await this.sessions.insert({
      tokenHash: hashAdminToken(token),
      adminId: admin.id,
      expiresAt,
      createdAt: now,
    });
    await this.accounts.recordLogin(admin.id, now);
    return { token, session: toResponse(admin, expiresAt) };
  }

  // AC3, AC6: the reason a session stopped working; none when the cookie is missing or unknown.
  async authenticate(token: string | undefined): Promise<AdminContext> {
    if (!token) throw sessionEnded();
    const state = await this.sessions.find(hashAdminToken(token));
    if (!state) throw sessionEnded();
    if (state.revokedAt) throw sessionEnded(state.revokeReason ?? undefined);
    if (state.admin.disabledAt) throw sessionEnded('disabled');
    if (state.expiresAt <= this.clock.now()) throw sessionEnded('expired');
    return {
      adminId: state.admin.id,
      session: toResponse(state.admin, state.expiresAt),
    };
  }

  // Signing out an ended session is still a success: the web only needs the cookie gone.
  async logout(token: string | undefined): Promise<void> {
    if (!token) return;
    await this.sessions.revoke(
      hashAdminToken(token),
      'signed_out',
      this.clock.now(),
    );
  }
}

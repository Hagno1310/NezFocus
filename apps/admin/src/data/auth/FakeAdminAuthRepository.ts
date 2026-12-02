import {
  ADMIN_SESSION_HOURS,
  ErrorCode,
  type AdminLoginRequest,
  type AdminProfile,
  type AdminSessionEndReason,
  type AdminSessionResponse,
} from '@nezfocus/shared';
import type { AdminAuthRepository } from '../../domain/auth/AdminAuthRepository';
import { ApiError, NetworkError } from '../api/client';

// Spec W4 › Thế giới mẫu: Hiếu, and Trâm disabled (world D). Same password as the backend seed.
const FAKE_PASSWORD = 'NezFocus@2026';
const ACCOUNTS: Record<string, AdminProfile & { disabled?: boolean }> = {
  'hieupt1003@gmail.com': {
    id: '1',
    email: 'hieupt1003@gmail.com',
    display_name: 'Hiếu',
  },
  'tramnguyen.ops@gmail.com': {
    id: '2',
    email: 'tramnguyen.ops@gmail.com',
    display_name: 'Trâm',
    disabled: true,
  },
};

// REQ-AUTH-02 as the backend's LoginLimiter: the 5th wrong try for an email waits 10 minutes.
const FAILS_PER_EMAIL = 5;
const BLOCK_SECONDS = 600;

const error = (
  status: number,
  code: number,
  extra: { reason?: string; retry_after?: number } = {},
) => new ApiError(status, { code, message: 'fake', ...extra });

// Same answers as the backend (shared/admin/auth.contract) so the sign-in page can be looked at
// in every state without it. Dev builds drive it from the console (data/repositories.ts).
type Cookie = {
  session: AdminSessionResponse | null;
  endedBy?: AdminSessionEndReason;
};

export type FakeFailure = 'network' | 'server' | 'hang' | null;

const COOKIE_KEY = 'nezfocus-fake-admin-session';

export class FakeAdminAuthRepository implements AdminAuthRepository {
  private memory: Cookie;
  private readonly jar: Storage | undefined;
  private fails = new Map<string, number>();
  private blockedUntil = new Map<string, number>();
  private failure: FakeFailure = null;
  private ipBlockedUntil = 0;

  // `jar` (dev: localStorage) plays the cookie: shared by the tabs, kept across reloads.
  constructor({
    signedIn = true,
    jar,
  }: { signedIn?: boolean; jar?: Storage } = {}) {
    this.jar = jar;
    const hieu = ACCOUNTS['hieupt1003@gmail.com']!;
    this.memory = { session: signedIn ? this.newSession(hieu) : null };
    if (jar && jar.getItem(COOKIE_KEY) == null) this.cookie = this.memory;
  }

  private get cookie(): Cookie {
    const raw = this.jar?.getItem(COOKIE_KEY);
    return raw ? (JSON.parse(raw) as Cookie) : this.memory;
  }

  private set cookie(cookie: Cookie) {
    this.memory = cookie;
    this.jar?.setItem(COOKIE_KEY, JSON.stringify(cookie));
  }

  private newSession({ id, email, display_name }: AdminProfile) {
    return {
      admin: { id, email, display_name },
      expires_at: new Date(
        Date.now() + ADMIN_SESSION_HOURS * 3_600_000,
      ).toISOString(),
    };
  }

  async login({ email, password }: AdminLoginRequest) {
    await this.failIfAsked();
    const now = Date.now();
    const wait = Math.max(
      this.ipBlockedUntil,
      this.blockedUntil.get(email) ?? 0,
    );
    if (wait > now)
      throw error(429, ErrorCode.RateLimited, {
        retry_after: Math.ceil((wait - now) / 1000),
      });

    const account = ACCOUNTS[email];
    if (!account || password !== FAKE_PASSWORD) {
      const fails = (this.fails.get(email) ?? 0) + 1;
      this.fails.set(email, fails);
      if (fails >= FAILS_PER_EMAIL)
        this.blockedUntil.set(email, now + BLOCK_SECONDS * 1000);
      throw error(401, ErrorCode.InvalidCredentials);
    }
    this.fails.delete(email);
    if (account.disabled) throw error(403, ErrorCode.Forbidden);
    const session = this.newSession(account);
    this.cookie = { session };
    return session;
  }

  async me() {
    await this.failIfAsked();
    const { session, endedBy } = this.cookie;
    if (session && Date.parse(session.expires_at) <= Date.now()) {
      this.end('expired');
      throw error(401, ErrorCode.TokenInvalid, { reason: 'expired' });
    }
    if (!session)
      throw error(
        401,
        ErrorCode.TokenInvalid,
        endedBy ? { reason: endedBy } : {},
      );
    return session;
  }

  async logout() {
    await this.failIfAsked();
    if (this.cookie.session) this.end('signed_out');
  }

  // Dev controls ---------------------------------------------------------------------------

  // No reason: the cookie is simply gone (40100 without a reason).
  end(reason?: AdminSessionEndReason) {
    this.cookie = { session: null, endedBy: reason };
  }

  expireIn(seconds: number) {
    const { session } = this.cookie;
    if (session)
      this.cookie = {
        session: {
          ...session,
          expires_at: new Date(Date.now() + seconds * 1000).toISOString(),
        },
      };
  }

  failWith(kind: FakeFailure) {
    this.failure = kind;
  }

  // Spec W4 frame `rate-limited`: the per-IP limit, 38 minutes left.
  blockIp(seconds: number) {
    this.ipBlockedUntil = Date.now() + seconds * 1000;
  }

  private async failIfAsked() {
    // Boot waiting past 10 seconds (spec W4 B4).
    if (this.failure === 'hang') await new Promise(() => undefined);
    if (this.failure === 'network') throw new NetworkError('fake offline');
    if (this.failure === 'server') throw error(500, ErrorCode.InternalError);
  }
}

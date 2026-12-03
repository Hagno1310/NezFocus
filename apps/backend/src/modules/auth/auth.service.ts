import { Injectable } from '@nestjs/common';
import {
  checkPassword,
  ErrorCode,
  suggestUsername,
  type ChangePasswordRequest,
  type CompleteAccountRequest,
  type CurrentUser,
  type DeviceInfo,
  type EmailCodeSentResponse,
  type EmailSignInResponse,
  type LoginRequest,
  type ResetPasswordRequest,
  type SessionResponse,
  type UsernameAvailableResponse,
  type VerifyEmailCodeRequest,
} from '@nezfocus/shared';
import { AppError, rateLimited } from '../../common/app-error.js';
import { Clock } from '../../common/clock.js';
import { SnowflakeGenerator } from '../../common/snowflake.js';
import { KeyValueStore } from '../../redis/key-value-store.js';
import {
  UsernameTakenError,
  UsersRepository,
} from '../users/users.repository.js';
import { suspensionOf } from '../users/suspension.js';
import { toCurrentUser } from '../users/users.dto.js';
import type { UserRow } from '../users/users.schema.js';
import { AuthMailer } from './auth-mailer.js';
import { EmailCodeService } from './email-code.service.js';
import { LoginLimiter } from './login-limiter.js';
import { PasswordHasher, verifyAccountPassword } from './password-hasher.js';
import { SessionService, type ClientInfo } from './session.service.js';

const USERNAME_CHECKS_PER_MINUTE = 30;
// REQ-AUTH-14 AC3 (shared by every dialog that asks for the password again): the 5th wrong
// try in 10 minutes is 40029.
const CONFIRM_FAILS = 5;
const CONFIRM_WINDOW = 10 * 60;

// A new password may not be the email, the part before @, or the username (CR-28 #9).
const personalInfoError = (
  password: string,
  user: Pick<UserRow, 'email' | 'username'>,
  field: string,
) => {
  const issues = checkPassword(password, {
    username: user.username,
    email: user.email,
  }).filter((issue) => issue === 'SAME_AS_PERSONAL_INFO');
  return issues.length
    ? new AppError(ErrorCode.ValidationError, 'Invalid request', {
        [field]: issues.map((code) => ({ code, message: code })),
      })
    : null;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly codes: EmailCodeService,
    private readonly users: UsersRepository,
    private readonly sessions: SessionService,
    private readonly hasher: PasswordHasher,
    private readonly kv: KeyValueStore,
    private readonly limiter: LoginLimiter,
    private readonly ids: SnowflakeGenerator,
    private readonly clock: Clock,
    private readonly mailer: AuthMailer,
  ) {}

  // REQ-AUTH-01/13: right code → new account (email verified) or sign-in to the existing one.
  async verifyEmailCode(
    body: VerifyEmailCodeRequest,
    client: ClientInfo,
  ): Promise<EmailSignInResponse> {
    await this.codes.consume(body.email, body.code);
    const existing = await this.users.findByEmail(body.email);
    const user =
      existing ??
      (await this.users.createVerified({
        id: this.ids.next(),
        email: body.email,
        now: this.clock.now(),
      }));
    const session = existing
      ? await this.startWithAlert(existing, body.device, client)
      : await this.sessions.start(user.id, body.device, client);
    return {
      ...session,
      user: toCurrentUser(user),
      suggested_username: user.accountCompletedAt
        ? null
        : suggestUsername(body.email),
    };
  }

  // REQ-AUTH-02 (limits in LoginLimiter).
  async login(
    body: LoginRequest,
    client: ClientInfo,
  ): Promise<SessionResponse> {
    const attempt = await this.limiter.begin(
      'login',
      body.email,
      client.ip ?? 'unknown',
    );
    const user = await this.users.findByEmail(body.email);
    const valid = await verifyAccountPassword(
      this.hasher,
      user?.passwordHash,
      body.password,
    );
    if (!user || !valid) {
      await attempt.failed();
      throw new AppError(
        ErrorCode.InvalidCredentials,
        'Wrong email or password',
      );
    }

    await attempt.succeeded();
    const session = await this.startWithAlert(user, body.device, client);
    return { ...session, user: toCurrentUser(user) };
  }

  private async startWithAlert(
    user: UserRow,
    device: DeviceInfo,
    client: ClientInfo,
  ) {
    this.refuseSuspended(user);
    const known = await this.sessions.isKnownDevice(user.id, device.id);
    const session = await this.sessions.start(user.id, device, client);
    if (!known && user.email)
      await this.mailer.sendNewDeviceAlert(user.email, {
        name: device.name,
        platform: client.platform,
      });
    return session;
  }

  // REQ-AUTH-01 Complete account. Format rules were checked by the request schema.
  async completeAccount(
    userId: bigint,
    body: CompleteAccountRequest,
  ): Promise<CurrentUser> {
    const user = await this.users.findById(userId);
    if (!user) throw new AppError(ErrorCode.TokenInvalid, 'Unknown account');
    if (user.accountCompletedAt)
      throw new AppError(ErrorCode.Conflict, 'Account already completed');

    const personal = personalInfoError(
      body.password,
      { email: user.email, username: body.username },
      'password',
    );
    if (personal) throw personal;

    try {
      const completed = await this.users.complete(userId, {
        username: body.username,
        displayName: body.display_name,
        passwordHash: await this.hasher.hash(body.password),
        termsVersion: body.terms_version,
        timezone: body.timezone,
        locale: body.locale,
        now: this.clock.now(),
      });
      if (!completed)
        throw new AppError(ErrorCode.Conflict, 'Account already completed');
      return toCurrentUser(completed);
    } catch (err) {
      if (!(err instanceof UsernameTakenError)) throw err;
      throw new AppError(ErrorCode.Conflict, 'Username already taken', {
        username: [{ code: 'TAKEN', message: 'Username already taken' }],
      });
    }
  }

  // A hint while typing; completeAccount checks again.
  async usernameAvailable(
    userId: bigint,
    username: string,
  ): Promise<UsernameAvailableResponse> {
    const window = await this.kv.increment(`username-check:${userId}`, 60);
    if (window.count > USERNAME_CHECKS_PER_MINUTE)
      throw rateLimited(window.resetIn);
    return { available: !(await this.users.usernameExists(username)) };
  }

  // REQ-AUTH-08: the same answer for every email; only an account gets the code by mail.
  async forgotPassword(email: string): Promise<EmailCodeSentResponse> {
    const user = await this.users.findByEmail(email);
    return this.codes.sendReset(email, user !== undefined);
  }

  // REQ-AUTH-08 AC4: code + new password in one step → signed in here, every other session
  // ended, a notice mailed. The code is checked first, so nobody without it learns anything
  // about the account from the password rules.
  async resetPassword(
    body: ResetPasswordRequest,
    client: ClientInfo,
  ): Promise<SessionResponse> {
    await this.codes.verify(body.email, body.code, 'reset_password');
    const user = await this.users.findByEmail(body.email);
    if (!user) {
      await this.codes.discard(body.email, 'reset_password');
      throw new AppError(
        ErrorCode.TokenLinkInvalid,
        'Code is invalid or expired',
      );
    }
    const personal = personalInfoError(body.password, user, 'password');
    if (personal) throw personal; // the code stays for the next try

    // A locked account keeps its password: the 40308 comes before any change.
    this.refuseSuspended(user);
    await this.codes.discard(body.email, 'reset_password');
    await this.setPassword(user, body.password, null);
    const session = await this.startWithAlert(user, body.device, client);
    return { ...session, user: toCurrentUser(user) };
  }

  // REQ-SAFE-02 AC1, AC5: before the pending-deletion dialog (REQ-ADMIN-04 AC4), no session.
  private refuseSuspended(user: UserRow) {
    const suspension = suspensionOf(user, this.clock.now());
    if (suspension)
      throw new AppError(
        ErrorCode.AccountSuspended,
        'This account is suspended',
        undefined,
        { suspension },
      );
  }

  // REQ-AUTH-14: proven with the current password or a reset code; this session stays.
  async changePassword(
    userId: bigint,
    sessionId: bigint,
    body: ChangePasswordRequest,
  ): Promise<void> {
    const user = await this.users.findById(userId);
    if (!user?.email)
      throw new AppError(ErrorCode.TokenInvalid, 'Unknown account');
    const personal = personalInfoError(body.new_password, user, 'new_password');
    if (personal) throw personal;

    if (body.code !== undefined) {
      await this.codes.verify(user.email, body.code, 'reset_password');
      await this.codes.discard(user.email, 'reset_password');
    } else await this.confirmPassword(user, body.current_password ?? '');
    await this.setPassword(user, body.new_password, sessionId);
  }

  // Every dialog that asks for the password again (AUTH-14, SRV-05 transfer, AUTH-10 delete)
  // shares one counter: wrong → 40102, the 5th wrong try in 10 minutes → 40029, and the
  // block holds until the window ends, even for the right password.
  async confirmPassword(user: UserRow, password: string): Promise<void> {
    const key = `password-confirm:fail:${user.id}`;
    const before = await this.kv.peek(key);
    if (before.count >= CONFIRM_FAILS) throw rateLimited(before.resetIn);
    const valid =
      user.passwordHash !== null &&
      (await this.hasher.verify(user.passwordHash, password));
    if (valid) return;
    const after = await this.kv.increment(key, CONFIRM_WINDOW);
    if (after.count >= CONFIRM_FAILS) throw rateLimited(after.resetIn);
    throw new AppError(ErrorCode.InvalidCredentials, 'Wrong password');
  }

  private async setPassword(
    user: UserRow,
    password: string,
    keep: bigint | null,
  ) {
    await this.users.setPasswordHash(
      user.id,
      await this.hasher.hash(password),
      this.clock.now(),
    );
    await this.sessions.revokeOthers(user.id, keep, 'password_reset');
    if (user.email) await this.mailer.sendPasswordChanged(user.email);
  }
}

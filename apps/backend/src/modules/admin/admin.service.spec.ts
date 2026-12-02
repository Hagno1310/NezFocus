import { ErrorCode } from '@nezfocus/shared';
import { AppError } from '../../common/app-error.js';
import { fixedClock } from '../../common/clock.js';
import { SnowflakeGenerator } from '../../common/snowflake.js';
import { MemoryKeyValueStore } from '../../redis/key-value-store.js';
import { LoginLimiter } from '../auth/login-limiter.js';
import type { PasswordHasher } from '../auth/password-hasher.js';
import type { AdminAccountsRepository } from './admin-accounts.repository.js';
import {
  AdminAccountError,
  AdminAccountsService,
} from './admin-accounts.service.js';
import { AdminAuthService } from './admin-auth.service.js';
import type {
  AdminSessionsRepository,
  AdminSessionState,
} from './admin-sessions.repository.js';
import { toAdminSessionJson } from './admin.dto.js';
import type {
  AdminAccountRow,
  AdminRevokeReason,
  PlatformAuditRow,
} from './admin.schema.js';

const PASSWORD = 'Quantri@2026';
const IP = '10.0.0.9';

type SessionRow = {
  adminId: bigint;
  expiresAt: Date;
  revokedAt: Date | null;
  revokeReason: AdminRevokeReason | null;
};

const setup = () => {
  const clock = fixedClock(new Date('2026-12-03T01:00:00.000Z')); // 08:00 in Hà Nội
  const accounts = new Map<bigint, AdminAccountRow>();
  const sessions = new Map<string, SessionRow>();
  const audits: PlatformAuditRow[] = [];

  const accountsRepo = {
    transaction: (work: (tx: never) => Promise<unknown>) => work({} as never),
    // Copies, like rows read from Postgres.
    findByEmail: async (email: string) => {
      const row = [...accounts.values()].find((a) => a.email === email);
      return row && { ...row };
    },
    findById: async (id: bigint) => {
      const row = accounts.get(id);
      return row && { ...row };
    },
    list: async () => [...accounts.values()].map((a) => ({ ...a })),
    insert: async (
      _: unknown,
      row: Omit<AdminAccountRow, 'disabledAt' | 'lastLoginAt'>,
    ) => {
      accounts.set(row.id, {
        disabledAt: null,
        lastLoginAt: null,
        ...row,
      });
    },
    recordLogin: async (id: bigint, at: Date) => {
      accounts.get(id)!.lastLoginAt = at;
    },
    update: async (_: unknown, id: bigint, patch: Partial<AdminAccountRow>) => {
      Object.assign(accounts.get(id)!, patch);
    },
    audit: async (_: unknown, row: PlatformAuditRow) => {
      audits.push(row);
    },
  } as unknown as AdminAccountsRepository;

  const sessionsRepo = {
    insert: async (row: SessionRow & { tokenHash: Buffer }) => {
      sessions.set(row.tokenHash.toString('hex'), {
        adminId: row.adminId,
        expiresAt: row.expiresAt,
        revokedAt: null,
        revokeReason: null,
      });
    },
    find: async (hash: Buffer): Promise<AdminSessionState | undefined> => {
      const s = sessions.get(hash.toString('hex'));
      return s && { ...s, admin: accounts.get(s.adminId)! };
    },
    revoke: async (hash: Buffer, reason: AdminRevokeReason, now: Date) => {
      const s = sessions.get(hash.toString('hex'));
      if (s && !s.revokedAt)
        Object.assign(s, { revokedAt: now, revokeReason: reason });
    },
    revokeAll: async (
      _: unknown,
      adminId: bigint,
      reason: AdminRevokeReason,
      now: Date,
    ) => {
      for (const s of sessions.values())
        if (s.adminId === adminId && !s.revokedAt && s.expiresAt > now)
          Object.assign(s, { revokedAt: now, revokeReason: reason });
    },
  } as unknown as AdminSessionsRepository;

  const hasher = {
    hash: async (p: string) => `hashed:${p}`,
    verify: async (h: string, p: string) => h === `hashed:${p}`,
  } as unknown as PasswordHasher;
  const ids = new SnowflakeGenerator(0, () => clock.now().getTime());

  const auth = new AdminAuthService(
    accountsRepo,
    sessionsRepo,
    hasher,
    new LoginLimiter(new MemoryKeyValueStore(clock)),
    clock,
  );
  const admins = new AdminAccountsService(
    accountsRepo,
    sessionsRepo,
    hasher,
    ids,
    clock,
  );
  const hieu = () =>
    admins.create({
      email: 'Hieu@NezFocus.app ',
      displayName: 'Hiếu',
      password: PASSWORD,
    });
  return { clock, auth, admins, audits, accounts, hieu };
};

const code = async (p: Promise<unknown>) => {
  const err = await p.then(
    () => null,
    (e: unknown) => e,
  );
  expect(err).toBeInstanceOf(AppError);
  return err as AppError;
};

const problem = async (p: Promise<unknown>) => {
  const err = await p.then(
    () => null,
    (e: unknown) => e,
  );
  expect(err).toBeInstanceOf(AdminAccountError);
  return (err as AdminAccountError).problem;
};

describe('AdminAuthService (REQ-ADMIN-01)', () => {
  it('signs in an admin for 12 hours and stores the email lowercase', async () => {
    const { auth, hieu, accounts } = setup();
    const admin = await hieu();
    expect(admin.email).toBe('hieu@nezfocus.app');
    expect(admin.passwordHash).toBe(`hashed:${PASSWORD}`);

    const { token, ...signedIn } = await auth.login(
      { email: 'hieu@nezfocus.app', password: PASSWORD },
      IP,
    );
    const session = toAdminSessionJson(signedIn);
    expect(session).toEqual({
      admin: {
        id: admin.id.toString(),
        email: 'hieu@nezfocus.app',
        display_name: 'Hiếu',
      },
      expires_at: '2026-12-03T13:00:00.000Z',
    });
    expect(accounts.get(admin.id)!.lastLoginAt).toEqual(
      new Date('2026-12-03T01:00:00.000Z'),
    );
    expect(toAdminSessionJson(await auth.authenticate(token))).toEqual(session);
  });

  it('AC1 (negative): a user account email and password are wrong credentials, no session', async () => {
    const { auth } = setup();
    const err = await code(
      auth.login(
        { email: 'an.nguyen@gmail.com', password: 'NezFocus@2026' },
        IP,
      ),
    );
    expect(err.code).toBe(ErrorCode.InvalidCredentials);
  });

  it('AC2: disabled → 40302 only with the right password; a wrong one stays 40102', async () => {
    const { auth, admins, hieu } = setup();
    const admin = await hieu();
    await admins.setDisabled(admin.id, true);

    const wrong = await code(
      auth.login({ email: 'hieu@nezfocus.app', password: 'Sai@20266' }, IP),
    );
    expect(wrong.code).toBe(ErrorCode.InvalidCredentials);
    const right = await code(
      auth.login({ email: 'hieu@nezfocus.app', password: PASSWORD }, IP),
    );
    expect(right.code).toBe(ErrorCode.Forbidden);
  });

  it('AC3: created 08:00, used 20:01 → 40100 expired; using it does not extend it', async () => {
    const { auth, hieu, clock } = setup();
    await hieu();
    const { token } = await auth.login(
      { email: 'hieu@nezfocus.app', password: PASSWORD },
      IP,
    );
    clock.advance(11 * 3600 + 59 * 60);
    await auth.authenticate(token);
    clock.advance(2 * 60);
    const err = await code(auth.authenticate(token));
    expect(err.code).toBe(ErrorCode.TokenInvalid);
    expect(err.details.reason).toBe('expired');
  });

  it('AC4, AC6: a new password ends the sessions in both browsers with reason password_reset', async () => {
    const { auth, admins, hieu } = setup();
    const admin = await hieu();
    const login = () =>
      auth.login({ email: 'hieu@nezfocus.app', password: PASSWORD }, IP);
    const [chrome, firefox] = [await login(), await login()];

    await admins.setPassword(admin.id, 'Moi@matkhau1');

    for (const { token } of [chrome, firefox]) {
      const err = await code(auth.authenticate(token));
      expect(err.code).toBe(ErrorCode.TokenInvalid);
      expect(err.details.reason).toBe('password_reset');
    }
  });

  it('signing out → signed_out; disabling → disabled', async () => {
    const { auth, admins, hieu } = setup();
    const admin = await hieu();
    const login = () =>
      auth.login({ email: 'hieu@nezfocus.app', password: PASSWORD }, IP);
    const out = await login();
    await auth.logout(out.token);
    expect((await code(auth.authenticate(out.token))).details.reason).toBe(
      'signed_out',
    );

    const live = await login();
    await admins.setDisabled(admin.id, true);
    expect((await code(auth.authenticate(live.token))).details.reason).toBe(
      'disabled',
    );
  });

  it('no cookie or an unknown one → 40100 without a reason', async () => {
    const { auth } = setup();
    for (const token of [undefined, 'not-a-session']) {
      const err = await code(auth.authenticate(token));
      expect(err.code).toBe(ErrorCode.TokenInvalid);
      expect(err.details.reason).toBeUndefined();
    }
  });

  it('REQ-AUTH-02 limits: the 6th try within 10 minutes waits 10 minutes, even with the right password', async () => {
    const { auth, hieu, clock } = setup();
    await hieu();
    const attempt = (password: string) =>
      auth.login({ email: 'hieu@nezfocus.app', password }, IP);
    for (let i = 0; i < 5; i++)
      expect((await code(attempt('Sai@20266'))).code).toBe(
        ErrorCode.InvalidCredentials,
      );
    const blocked = await code(attempt(PASSWORD));
    expect(blocked.code).toBe(ErrorCode.RateLimited);
    expect(blocked.details.retryAfter).toBe(600);

    clock.advance(600);
    await attempt(PASSWORD);
  });

  it('REQ-AUTH-02 limits: 20 wrong tries an hour from one IP, across emails', async () => {
    const { auth } = setup();
    for (let i = 0; i < 20; i++)
      await code(
        auth.login({ email: `x${i}@nezfocus.app`, password: 'Sai@20266' }, IP),
      );
    const err = await code(
      auth.login({ email: 'x99@nezfocus.app', password: 'Sai@20266' }, IP),
    );
    expect(err.code).toBe(ErrorCode.RateLimited);
  });
});

describe('AdminAccountsService (SRS 4.11 CLI menu)', () => {
  it('ADMIN-06 AC2: creating writes "CLI · Tạo admin · email" with no password', async () => {
    const { hieu, audits } = setup();
    const admin = await hieu();
    expect(audits).toEqual([
      expect.objectContaining({
        adminId: null,
        actionType: 'ADMIN_CREATE',
        targetType: 'admin',
        targetId: admin.id,
        details: { email: 'hieu@nezfocus.app', display_name: 'Hiếu' },
      }),
    ]);
    expect(
      JSON.stringify(audits, (_, v: unknown) =>
        typeof v === 'bigint' ? `${v}` : v,
      ),
    ).not.toContain(PASSWORD);
  });

  it('names clash ignoring case but not accents; emails clash; a user email is fine', async () => {
    const { admins, hieu } = setup();
    await hieu();
    const create = (email: string, displayName: string) =>
      admins.create({ email, displayName, password: PASSWORD });

    expect(await problem(create('b@nezfocus.app', 'hiếu'))).toEqual({
      code: 'NAME_TAKEN',
    });
    expect(await problem(create('HIEU@nezfocus.app', 'Bình'))).toEqual({
      code: 'EMAIL_TAKEN',
    });
    await create('b@nezfocus.app', 'Hiểu');
    await create('an.nguyen@gmail.com', 'An');
  });

  it('DEC-37 password rules and a 1–64 character name', async () => {
    const { admins } = setup();
    expect(
      await problem(
        admins.create({
          email: 'c@nezfocus.app',
          displayName: 'C',
          password: 'ngan',
        }),
      ),
    ).toMatchObject({ code: 'PASSWORD_RULES' });
    expect(
      await problem(
        admins.create({
          email: 'c@nezfocus.app',
          displayName: '  ',
          password: PASSWORD,
        }),
      ),
    ).toEqual({ code: 'NAME_INVALID' });
    expect(
      await problem(
        admins.create({
          email: 'không-phải-email',
          displayName: 'C',
          password: PASSWORD,
        }),
      ),
    ).toEqual({ code: 'EMAIL_INVALID' });
  });

  it('every change is logged: password, rename (old and new), disable, enable', async () => {
    const { admins, hieu, audits } = setup();
    const admin = await hieu();
    await admins.setPassword(admin.id, 'Moi@matkhau1');
    await admins.rename(admin.id, 'Hiếu Phạm');
    await admins.setDisabled(admin.id, true);
    await admins.setDisabled(admin.id, false);

    expect(audits.map((a) => [a.actionType, a.details])).toEqual([
      ['ADMIN_CREATE', { email: 'hieu@nezfocus.app', display_name: 'Hiếu' }],
      ['ADMIN_PASSWORD_SET', null],
      ['ADMIN_RENAME', { old_name: 'Hiếu', new_name: 'Hiếu Phạm' }],
      ['ADMIN_DISABLE', null],
      ['ADMIN_ENABLE', null],
    ]);
  });

  it('renaming to a name another admin holds → NAME_TAKEN; changing only its own case is allowed', async () => {
    const { admins, hieu } = setup();
    const admin = await hieu();
    await admins.create({
      email: 'b@nezfocus.app',
      displayName: 'Bình',
      password: PASSWORD,
    });
    expect(await problem(admins.rename(admin.id, 'BÌNH'))).toEqual({
      code: 'NAME_TAKEN',
    });
    await admins.rename(admin.id, 'HIẾU');
  });
});

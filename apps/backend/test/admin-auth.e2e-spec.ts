import { randomInt, randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import {
  ADMIN_SESSION_COOKIE,
  AdminAuthRoutes,
  ErrorCode,
  type AdminSessionResponse,
} from '@nezfocus/shared';
import { eq, sql } from 'drizzle-orm';
import request from 'supertest';
import { Clock } from '../src/common/clock.js';
import { DB, type Db } from '../src/db/db.module.js';
import { AdminAccountsService } from '../src/modules/admin/admin-accounts.service.js';
import {
  adminSessions,
  platformAuditLogs,
} from '../src/modules/admin/admin.schema.js';
import {
  CapturingMailer,
  completion,
  createTestApp,
  http,
  signInWithCode,
  uniqueEmail,
  uniqueUsername,
} from './helpers.js';

const PASSWORD = 'Quantri@2026';
const randomIp = () => `198.51.${randomInt(0, 256)}.${randomInt(1, 255)}`;

// REQ-ADMIN-01, REQ-ADMIN-06 AC3 through HTTP, Postgres and Redis. Needs `pnpm dev:infra`.
describe('Admin sign-in (e2e)', () => {
  let app: INestApplication;
  let mailer: CapturingMailer;
  let db: Db;
  let admins: AdminAccountsService;
  let now = new Date('2026-12-03T01:00:00.000Z'); // 08:00 in Hà Nội

  beforeAll(async () => {
    ({ app, mailer } = await createTestApp((b) =>
      b.overrideProvider(Clock).useValue({ now: () => now }),
    ));
    db = app.get(DB);
    admins = app.get(AdminAccountsService);
  });

  afterAll(async () => {
    await app.close();
  });

  const api = () => request(app.getHttpServer());
  const newAdmin = async () => {
    const email = uniqueEmail('admin');
    const admin = await admins.create({
      email,
      displayName: `Hiếu ${randomUUID().slice(0, 6)}`,
      password: PASSWORD,
    });
    return { ...admin, email };
  };
  const login = (email: string, password = PASSWORD, ip = randomIp()) =>
    api()
      .post(`/api/v1${AdminAuthRoutes.login}`)
      .set('X-Forwarded-For', ip)
      .send({ email, password });
  const cookieOf = (res: request.Response) =>
    ([] as string[])
      .concat(res.headers['set-cookie'] ?? [])
      .find((c) => c.startsWith(`${ADMIN_SESSION_COOKIE}=`))!;
  const me = (cookie: string) =>
    api()
      .get(`/api/v1${AdminAuthRoutes.me}`)
      .set('Cookie', cookie.split(';')[0]!);

  it('signs in with an HttpOnly, Secure, SameSite=Strict cookie for 12 hours; me answers, never cached', async () => {
    const admin = await newAdmin();
    const res = await login(admin.email.toUpperCase()).expect(200);
    const body = res.body as AdminSessionResponse;
    expect(body).toEqual({
      admin: {
        id: admin.id.toString(),
        email: admin.email,
        display_name: admin.displayName,
      },
      expires_at: '2026-12-03T13:00:00.000Z',
    });
    const cookie = cookieOf(res);
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/Secure/);
    expect(cookie).toMatch(/SameSite=Strict/);
    expect(cookie).toMatch(/Path=\/api\/v1\/admin/);
    expect(cookie).toMatch(/Expires=Thu, 03 Dec 2026 13:00:00 GMT/);

    const mine = await me(cookie).expect(200);
    expect(mine.body).toEqual(body);
    expect(mine.headers['cache-control']).toBe('no-store');
    expect(mine.headers.date).toBeDefined();
  });

  it('AC1 (negative): a user account email and password → 40102, no session', async () => {
    const email = uniqueEmail();
    const session = await signInWithCode(app, mailer, email);
    await http(app)
      .post('/auth/complete-account')
      .auth(session.access_token, { type: 'bearer' })
      .send(completion(uniqueUsername()))
      .expect(200);

    const res = await login(email, completion('x').password).expect(401);
    expect(res.body.code).toBe(ErrorCode.InvalidCredentials);
    expect(cookieOf(res)).toBeUndefined();
  });

  it('AC2: disabled → 40302 only with the right password, 40102 with a wrong one', async () => {
    const admin = await newAdmin();
    await admins.setDisabled(admin.id, true);
    expect((await login(admin.email, 'Sai@20266').expect(401)).body.code).toBe(
      ErrorCode.InvalidCredentials,
    );
    const res = await login(admin.email).expect(403);
    expect(res.body.code).toBe(ErrorCode.Forbidden);
    expect(cookieOf(res)).toBeUndefined();
  });

  it('AC3: signed in 08:00, called 20:01 → 40100 expired', async () => {
    const admin = await newAdmin();
    const cookie = cookieOf(await login(admin.email).expect(200));
    const start = now;
    try {
      now = new Date(start.getTime() + (12 * 60 + 1) * 60_000);
      const res = await me(cookie).expect(401);
      expect(res.body).toMatchObject({
        code: ErrorCode.TokenInvalid,
        reason: 'expired',
      });
    } finally {
      now = start;
    }
  });

  it('AC4, AC6: a new password from the CLI service ends both browsers → 40100 password_reset', async () => {
    const admin = await newAdmin();
    const chrome = cookieOf(await login(admin.email).expect(200));
    const firefox = cookieOf(await login(admin.email).expect(200));

    await admins.setPassword(admin.id, 'Moi@matkhau1');

    for (const cookie of [chrome, firefox]) {
      const res = await me(cookie).expect(401);
      expect(res.body).toMatchObject({
        code: ErrorCode.TokenInvalid,
        reason: 'password_reset',
      });
    }
    const rows = await db
      .select({ reason: adminSessions.revokeReason })
      .from(adminSessions)
      .where(eq(adminSessions.adminId, admin.id));
    expect(rows.map((r) => r.reason)).toEqual([
      'password_reset',
      'password_reset',
    ]);
  });

  it('signing out clears the cookie → signed_out; disabling → disabled; no cookie → no reason', async () => {
    const admin = await newAdmin();
    const first = cookieOf(await login(admin.email).expect(200));
    const out = await api()
      .post(`/api/v1${AdminAuthRoutes.logout}`)
      .set('Cookie', first.split(';')[0]!)
      .expect(204);
    expect(cookieOf(out)).toMatch(/^admin_session=;.*Expires=Thu, 01 Jan 1970/);
    expect((await me(first).expect(401)).body.reason).toBe('signed_out');

    const second = cookieOf(await login(admin.email).expect(200));
    await admins.setDisabled(admin.id, true);
    expect((await me(second).expect(401)).body.reason).toBe('disabled');

    const none = await api().get(`/api/v1${AdminAuthRoutes.me}`).expect(401);
    expect(none.body.code).toBe(ErrorCode.TokenInvalid);
    expect(none.body.reason).toBeUndefined();
  });

  it('AC5 / SAFE-02 AC2 (negative): an app access token on any /admin/* → 40401, even with the same email and a valid admin cookie', async () => {
    const admin = await newAdmin();
    const cookie = cookieOf(await login(admin.email).expect(200)).split(
      ';',
    )[0]!;
    const user = await signInWithCode(app, mailer, admin.email);

    const bearer = { type: 'bearer' as const };
    for (const call of [
      () => api().get(`/api/v1${AdminAuthRoutes.me}`),
      () => api().get(`/api/v1${AdminAuthRoutes.me}`).set('Cookie', cookie),
      () =>
        api()
          .post(`/api/v1${AdminAuthRoutes.login}`)
          .send({ email: admin.email, password: PASSWORD }),
      () => api().post(`/api/v1${AdminAuthRoutes.logout}`),
      () => api().get('/api/v1/admin/reports'),
    ]) {
      const res = await call().auth(user.access_token, bearer).expect(404);
      expect(res.body.code).toBe(ErrorCode.NotFound);
    }
  });

  it('REQ-AUTH-02 limits: 5 wrong tries, the 6th waits 10 minutes with Retry-After', async () => {
    const admin = await newAdmin();
    const ip = randomIp();
    for (let i = 0; i < 5; i++)
      await login(admin.email, 'Sai@20266', ip).expect(401);
    const blocked = await login(admin.email, PASSWORD, ip).expect(429);
    expect(blocked.body.code).toBe(ErrorCode.RateLimited);
    expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(590);
  });

  it('ADMIN-06 AC3 (negative): the app database account cannot UPDATE, DELETE or TRUNCATE platform_audit_logs', async () => {
    const admin = await newAdmin(); // writes ADMIN_CREATE
    const [row] = await db
      .select()
      .from(platformAuditLogs)
      .where(eq(platformAuditLogs.targetId, admin.id));
    expect(row).toMatchObject({ actionType: 'ADMIN_CREATE', adminId: null });

    for (const statement of [
      sql`UPDATE platform_audit_logs SET note = 'sửa' WHERE id = ${row!.id}`,
      sql`DELETE FROM platform_audit_logs WHERE id = ${row!.id}`,
      sql`TRUNCATE platform_audit_logs`,
    ])
      await expect(db.execute(statement)).rejects.toThrow();

    const [still] = await db
      .select()
      .from(platformAuditLogs)
      .where(eq(platformAuditLogs.id, row!.id));
    expect(still).toEqual(row);
  });
});

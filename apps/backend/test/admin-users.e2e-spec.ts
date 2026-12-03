import { randomInt, randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import {
  AdminUserRoutes,
  ErrorCode,
  type AdminLiveUser,
  type AdminUserActionResult,
  type AdminUserListResponse,
  type AdminUserSeen,
} from '@nezfocus/shared';
import { and, eq } from 'drizzle-orm';
import request from 'supertest';
import { Clock } from '../src/common/clock.js';
import { DB, type Db } from '../src/db/db.module.js';
import { platformAuditLogs } from '../src/modules/admin/admin.schema.js';
import { notifications } from '../src/modules/notifications/notifications.schema.js';
import { reportTargets } from '../src/modules/safety/reports.schema.js';
import { servers } from '../src/modules/servers/servers.schema.js';
import { AccountDeletionService } from '../src/modules/users/account-deletion.service.js';
import { users } from '../src/modules/users/users.schema.js';
import {
  DAY,
  MINUTE,
  reportWorld,
  signInAdmin,
  type ReportWorld,
} from './admin-world.js';
import {
  completion,
  createTestApp,
  device,
  http,
  signInWithCode,
  uniqueEmail,
  uniqueUsername,
  type CapturingMailer,
} from './helpers.js';

const START = new Date('2026-10-19T14:55:00.000Z'); // 21:55 in Hà Nội (spec W2)
const PASSWORD = completion('x').password;
const randomIp = () => `203.0.${randomInt(0, 256)}.${randomInt(1, 255)}`;

const ACTIVE: AdminUserSeen = {
  account_status: 'active',
  suspended: false,
  suspended_until: null,
};

// REQ-ADMIN-04 (P4-A4.6 #180) through HTTP and Postgres; needs `pnpm dev:infra`. Each test makes
// its own people (shared database) and searches by a word only they carry.
describe('Admin users (e2e)', () => {
  let app: INestApplication;
  let mailer: CapturingMailer;
  let db: Db;
  let kit: ReportWorld;
  let cookie: string;
  let other: string;
  let now = START;

  beforeAll(async () => {
    ({ app, mailer } = await createTestApp((b) =>
      b.overrideProvider(Clock).useValue({ now: () => now }),
    ));
    db = app.get(DB);
    kit = reportWorld(app, () => now);
    ({ cookie } = await signInAdmin(app));
    ({ cookie: other } = await signInAdmin(app));
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    now = START;
  });

  const get = (path: string, as = cookie) =>
    request(app.getHttpServer()).get(`/api/v1${path}`).set('Cookie', as);
  const post = (route: string, id: bigint, body: object, as = cookie) =>
    request(app.getHttpServer())
      .post(`/api/v1${route.replace(':id', String(id))}`)
      .set('Cookie', as)
      .send(body);
  const list = async (query: string) =>
    (await get(`${AdminUserRoutes.list}?${query}`).expect(200))
      .body as AdminUserListResponse;
  const detail = async (id: bigint) =>
    (await get(AdminUserRoutes.one.replace(':id', String(id))).expect(200))
      .body as AdminLiveUser;
  const logsAbout = (id: bigint) =>
    db
      .select()
      .from(platformAuditLogs)
      .where(eq(platformAuditLogs.targetId, id));
  const set = (id: bigint, values: Partial<typeof users.$inferInsert>) =>
    db.update(users).set(values).where(eq(users.id, id));

  // A person whose username carries `word`, made `minutesAgo` before now.
  const named = async (word: string, minutesAgo = 0, displayName = 'Người') => {
    const p = await kit.person(displayName);
    const username = `w2_${word}_${randomUUID().slice(0, 4)}`;
    await set(p.id, {
      username,
      email: `${username}@example.com`,
      createdAt: new Date(now.getTime() - minutesAgo * MINUTE),
    });
    return { id: p.id, username };
  };

  // A completed account that signs in with a password: the person a lock is tested on.
  const realAccount = async () => {
    const email = uniqueEmail('vu');
    const session = await signInWithCode(app, mailer, email, device());
    await http(app)
      .post('/auth/complete-account')
      .auth(session.access_token, { type: 'bearer' })
      .send({ ...completion(uniqueUsername()), display_name: 'Vũ' })
      .expect(200);
    return { id: BigInt(session.user.id), email };
  };
  const login = (email: string) =>
    http(app)
      .post('/auth/login')
      .set('X-Forwarded-For', randomIp())
      .send({ email, password: PASSWORD, device: device() });

  describe('S-ADM-USR-01 list', () => {
    it('AC2: username or email, no case or accents; never the display name', async () => {
      const word = randomUUID().slice(0, 6);
      const byName = await named(`${word}khanh`, 3);
      const byEmail = await named('x', 2);
      await set(byEmail.id, { email: `${word}khanh.le@gmail.com` });
      const onlyDisplay = await named(word, 1, 'Ngọc Khánh');

      const found = await list(`q=${encodeURIComponent(`${word}KHÁNH`)}`);
      expect(found.items.map((u) => u.id)).toEqual([
        byEmail.id.toString(),
        byName.id.toString(),
      ]);
      expect(found.total).toBe(2);
      expect(found.page_size).toBe(50);
      expect(JSON.stringify(found)).not.toContain(onlyDisplay.username);
    });

    it('hides purged and never-completed accounts, and does not count them', async () => {
      const word = randomUUID().slice(0, 6);
      const shown = await named(word);
      const purged = await named(word);
      const halfway = await named(word);
      await set(purged.id, { accountStatus: 'deleted' });
      await set(halfway.id, { accountCompletedAt: null });

      const found = await list(`q=${word}`);
      expect(found.items.map((u) => u.id)).toEqual([shown.id.toString()]);
      expect(found.total).toBe(1);
      await get(AdminUserRoutes.one.replace(':id', String(halfway.id))).expect(
        404,
      );
    });

    it('filters: locked and pending deletion both count someone who is both (CR-29 A2)', async () => {
      const word = randomUUID().slice(0, 6);
      const plain = await named(word, 4);
      const locked = await named(word, 3);
      const leaving = await named(word, 2);
      const both = await named(word, 1);
      const expired = await named(word, 0);
      await set(locked.id, {
        suspendedAt: START,
        suspendedUntil: new Date(START.getTime() + 7 * DAY),
        suspensionReason: 'scam',
      });
      await set(leaving.id, {
        accountStatus: 'pending_deletion',
        deletionRequestedAt: new Date(START.getTime() - DAY),
      });
      await set(both.id, {
        accountStatus: 'pending_deletion',
        deletionRequestedAt: START,
        suspendedAt: START,
        suspendedUntil: null,
      });
      await set(expired.id, {
        suspendedAt: new Date(START.getTime() - 9 * DAY),
        suspendedUntil: new Date(START.getTime() - 2 * DAY),
      });
      const ids = async (status: string) =>
        (await list(`q=${word}&status=${status}`)).items.map((u) => u.id);

      expect(await ids('suspended')).toEqual([
        both.id.toString(),
        locked.id.toString(),
      ]);
      expect(await ids('pending_deletion')).toEqual([
        both.id.toString(),
        leaving.id.toString(),
      ]);
      expect(await ids('active')).toEqual([
        expired.id.toString(),
        plain.id.toString(),
      ]);
      const row = (await list(`q=${word}`)).items.find(
        (u) => u.id === leaving.id.toString(),
      );
      expect(row).toMatchObject({
        account_status: 'pending_deletion',
        suspension: null,
        deletion_at: new Date(START.getTime() + 13 * DAY).toISOString(),
      });
    });

    it('sorts by open reports, ties newest first; another column answers 40001', async () => {
      const word = randomUUID().slice(0, 6);
      const older = await named(word, 3);
      const newer = await named(word, 2);
      const none = await named(word, 1);
      const w = await kit.world();
      for (const subject of [older, newer])
        await kit.file({
          targetType: 'user',
          targetId: subject.id,
          subjectId: subject.id,
          at: START,
          evidence: { kind: 'user' } as never,
          reports: [{ reporterId: w.ha.id, reason: 'spam' }],
        });

      const sorted = await list(`q=${word}&sort=open_reports`);
      expect(sorted.items.map((u) => [u.id, u.open_reports])).toEqual([
        [newer.id.toString(), 1],
        [older.id.toString(), 1],
        [none.id.toString(), 0],
      ]);
      const oldest = await list(`q=${word}&sort=created_at&dir=asc`);
      expect(oldest.items[0]!.id).toBe(older.id.toString());
      const bad = await get(`${AdminUserRoutes.list}?sort=email`).expect(400);
      expect(bad.body.code).toBe(ErrorCode.ValidationError);
    });
  });

  describe('S-ADM-USR-02 page and actions', () => {
    it('AC3: the page carries no message text; reports, history and servers are there', async () => {
      const w = await kit.world();
      const email = uniqueEmail('khanh');
      await set(w.khanh.id, { email });
      const c = await w.fileMessage('Bán đề thi giữa kỳ có đáp án 50k', START);
      const owned = await kit.serverWith('Chợ tài liệu K22', w.khanh.id, []);

      const page = await detail(w.khanh.id);
      expect(page).toMatchObject({
        deleted: false,
        username: w.khanh.username,
        email,
        account_status: 'active',
        suspension: null,
        handled_reports: 0,
        history: [],
        owned_servers: [{ id: owned.id.toString(), name: 'Chợ tài liệu K22' }],
      });
      expect(page.open_reports.map((r) => r.case_no)).toEqual([c.caseNo]);
      expect(page.servers.map((s) => [s.name, s.role])).toEqual([
        ['Chợ tài liệu K22', 'owner'],
        ['Ôn thi Giải tích 2', 'member'],
      ]);
      expect(JSON.stringify(page)).not.toContain('Bán đề thi');
    });

    it('locking from here closes no report and logs one row; the history says so', async () => {
      const w = await kit.world();
      const c = await w.fileMessage('Bán đề', START);

      const res = await post(AdminUserRoutes.suspend, w.khanh.id, {
        seen: ACTIVE,
        reason: 'scam',
        message: 'Đừng bán đề nữa.',
        duration: '30d',
        note: 'Ghi chú',
      }).expect(200);
      const done = res.body as AdminUserActionResult;
      const user = done.user as AdminLiveUser;
      expect(user.suspension).toEqual({
        until: new Date(START.getTime() + 30 * DAY).toISOString(),
        reason: 'scam',
      });
      expect(user.history[0]).toMatchObject({
        id: done.log_id,
        action: 'USER_SUSPEND',
        case_no: null,
        duration: '30d',
        reason: 'scam',
        message: 'Đừng bán đề nữa.',
        note: 'Ghi chú',
      });
      const [target] = await db
        .select()
        .from(reportTargets)
        .where(eq(reportTargets.id, c.id));
      expect(target!.status).toBe('open');
      expect(await logsAbout(w.khanh.id)).toHaveLength(1);
    });

    it('AC5: another admin locked meanwhile → 40910, no second lock', async () => {
      const w = await kit.world();
      await post(
        AdminUserRoutes.suspend,
        w.khanh.id,
        { seen: ACTIVE, reason: 'scam', duration: '7d' },
        other,
      ).expect(200);

      const late = await post(AdminUserRoutes.suspend, w.khanh.id, {
        seen: ACTIVE,
        reason: 'scam',
        duration: '30d',
      }).expect(409);
      expect(late.body.code).toBe(ErrorCode.AdminSubjectChanged);
      expect(await logsAbout(w.khanh.id)).toHaveLength(1);
      expect((await detail(w.khanh.id)).suspension?.until).toBe(
        new Date(START.getTime() + 7 * DAY).toISOString(),
      );
    });

    it('AC1: unlocking after a permanent lock lets them in; the Owner they passed on stays', async () => {
      const vu = await realAccount();
      const y = await kit.person('Ý');
      const s = await kit.serverWith('Soi kèo bóng đá', vu.id, [y.id]);
      await post(AdminUserRoutes.suspend, vu.id, {
        seen: ACTIVE,
        reason: 'scam',
        duration: 'permanent',
      }).expect(200);
      await login(vu.email).expect(403);
      expect((await detail(vu.id)).owner_passed_on).toBe(true);

      now = new Date(START.getTime() + 5 * MINUTE); // inside the admin session
      const res = await post(AdminUserRoutes.unsuspend, vu.id, {
        seen: {
          account_status: 'active',
          suspended: true,
          suspended_until: null,
        },
        note: 'Đã kháng nghị',
      }).expect(200);

      await login(vu.email).expect(200);
      const [server] = await db
        .select()
        .from(servers)
        .where(eq(servers.id, s.id));
      expect(server!.ownerId).toBe(y.id);
      const user = (res.body as AdminUserActionResult).user as AdminLiveUser;
      expect(user.history.map((h) => h.action)).toEqual([
        'USER_UNSUSPEND',
        'USER_SUSPEND',
      ]);
      // No inbox item or email for an unlock (REQ-ADMIN-04 W2).
      const items = await db
        .select()
        .from(notifications)
        .where(eq(notifications.userId, vu.id));
      expect(items).toEqual([]);
    });

    it('D1: unlocking a lock that just ran out → 40910 and no history', async () => {
      const w = await kit.world();
      const until = new Date(START.getTime() - MINUTE);
      await set(w.khanh.id, {
        suspendedAt: new Date(START.getTime() - 7 * DAY),
        suspendedUntil: until,
      });

      await post(AdminUserRoutes.unsuspend, w.khanh.id, {
        seen: {
          account_status: 'active',
          suspended: true,
          suspended_until: until.toISOString(),
        },
      }).expect(409);
      expect(await logsAbout(w.khanh.id)).toEqual([]);
    });

    it('unlocking someone who is not locked, as the page saw them → 40910 and no history', async () => {
      const w = await kit.world();
      const res = await post(AdminUserRoutes.unsuspend, w.khanh.id, {
        seen: {
          account_status: 'active',
          suspended: false,
          suspended_until: null,
        },
      }).expect(409);
      expect(res.body.code).toBe(ErrorCode.AdminSubjectChanged);
      expect(await logsAbout(w.khanh.id)).toEqual([]);
    });

    it('AC4: a pending deletion is locked; they cannot sign in to cancel, and the purge still runs', async () => {
      const vu = await realAccount();
      const requested = new Date(START.getTime() - 2 * DAY);
      await set(vu.id, {
        accountStatus: 'pending_deletion',
        deletionRequestedAt: requested,
      });

      await post(AdminUserRoutes.suspend, vu.id, {
        seen: { ...ACTIVE, account_status: 'pending_deletion' },
        reason: 'harassment',
        duration: '7d',
      }).expect(200);

      const refused = await login(vu.email).expect(403);
      expect(refused.body.code).toBe(ErrorCode.AccountSuspended);
      const [row] = await db.select().from(users).where(eq(users.id, vu.id));
      expect(row!.accountStatus).toBe('pending_deletion');

      now = new Date(requested.getTime() + 14 * DAY + MINUTE);
      expect(await app.get(AccountDeletionService).purge()).toContain(vu.id);
    });

    it('reset profile: a notice for them and one row; refused while pending deletion', async () => {
      const w = await kit.world();
      const res = await post(AdminUserRoutes.resetProfile, w.khanh.id, {
        seen: ACTIVE,
        reason: 'impersonation',
        message: 'Đổi tên đi.',
      }).expect(200);
      const user = (res.body as AdminUserActionResult).user as AdminLiveUser;
      expect(user.display_name).toBe(w.khanh.username);
      expect(user.history[0]).toMatchObject({
        action: 'PROFILE_RESET',
        reason: 'impersonation',
      });
      const told = await db
        .select()
        .from(notifications)
        .where(
          and(
            eq(notifications.userId, w.khanh.id),
            eq(notifications.type, 'profile_reset'),
          ),
        );
      expect(told).toHaveLength(1);

      await set(w.ha.id, {
        accountStatus: 'pending_deletion',
        deletionRequestedAt: START,
      });
      const refused = await post(AdminUserRoutes.resetProfile, w.ha.id, {
        seen: { ...ACTIVE, account_status: 'pending_deletion' },
        reason: 'spam',
      }).expect(400);
      expect(refused.body.errors.action[0].code).toBe(
        'ACCOUNT_PENDING_DELETION',
      );
      expect(await logsAbout(w.ha.id)).toEqual([]);
    });

    it('a purged account: dates and the admin actions only', async () => {
      const w = await kit.world();
      await post(AdminUserRoutes.suspend, w.khanh.id, {
        seen: ACTIVE,
        reason: 'spam',
        duration: '7d',
      }).expect(200);
      const requested = new Date(START.getTime() - 20 * DAY);
      await set(w.khanh.id, {
        accountStatus: 'deleted',
        deletionRequestedAt: requested,
        username: null,
        email: null,
      });

      const res = await get(
        AdminUserRoutes.one.replace(':id', String(w.khanh.id)),
      ).expect(200);
      expect(res.body).toEqual({
        deleted: true,
        id: w.khanh.id.toString(),
        deleted_at: new Date(requested.getTime() + 14 * DAY).toISOString(),
        deletion_requested_at: requested.toISOString(),
        history: [expect.objectContaining({ action: 'USER_SUSPEND' })],
      });
    });

    it('answers 40401 for no such user', async () => {
      const res = await get(AdminUserRoutes.one.replace(':id', '1')).expect(
        404,
      );
      expect(res.body.code).toBe(ErrorCode.NotFound);
    });
  });
});

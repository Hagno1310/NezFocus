import { randomInt, randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import {
  addDays,
  AdminAuditLogRoutes,
  AdminReportRoutes,
  AdminUserRoutes,
  ErrorCode,
  type AdminAuditItem,
  type AdminAuditLogPage,
  type AdminReportActionRequest,
  type AdminUserSeen,
} from '@nezfocus/shared';
import { eq, max } from 'drizzle-orm';
import request from 'supertest';
import { Clock } from '../src/common/clock.js';
import { DB, type Db } from '../src/db/db.module.js';
import { AdminAccountsService } from '../src/modules/admin/admin-accounts.service.js';
import { platformAuditLogs } from '../src/modules/admin/admin.schema.js';
import { users } from '../src/modules/users/users.schema.js';
import {
  MINUTE,
  reportWorld,
  signInAdmin,
  type ReportWorld,
} from './admin-world.js';
import { createTestApp, uniqueEmail } from './helpers.js';

const HOUR = 60 * MINUTE;
const vn = (day: string, hours: number) =>
  new Date(Date.parse(`${day}T00:00:00+07:00`) + hours * HOUR);
const ACTIVE: AdminUserSeen = {
  account_status: 'active',
  suspended_until: null,
  suspended: false,
};

// REQ-ADMIN-06 (P4-A4.10 #175) through HTTP and Postgres; needs `pnpm dev:infra`. The database
// is shared and never emptied: each test moves the clock to its own day decades ahead and
// filters by it or by its own admin.
describe('Admin audit log (e2e)', () => {
  let app: INestApplication;
  let db: Db;
  let kit: ReportWorld;
  let accounts: AdminAccountsService;
  let now: Date | null = null;

  beforeAll(async () => {
    ({ app } = await createTestApp((b) =>
      b.overrideProvider(Clock).useValue({ now: () => now ?? new Date() }),
    ));
    db = app.get(DB);
    kit = reportWorld(app, () => now ?? new Date());
    accounts = app.get(AdminAccountsService);
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(() => {
    now = null;
  });

  // `last`: a day after every row already written, for the open-ended ranges ("Hôm nay" runs on
  // to the end of time, so later rows of earlier runs would land in it).
  const ownDay = async (hour = 21, last = false) => {
    const today = last
      ? addDays(await lastDay(), 2)
      : addDays('2110-01-01', randomInt(0, 20_000)); // past admin-overview's days (2040 to 2095)
    now = vn(today, hour);
    const signed = await signInAdmin(app);
    const get = (query: string) =>
      request(app.getHttpServer())
        .get(`/api/v1${AdminAuditLogRoutes.list}?${query}`)
        .set('Cookie', signed.cookie);
    const list = async (query: string) =>
      (await get(query).expect(200)).body as AdminAuditLogPage;
    const post = (path: string, body: object) =>
      request(app.getHttpServer())
        .post(`/api/v1${path}`)
        .set('Cookie', signed.cookie)
        .send(body)
        .expect(200);
    return { today, ...signed, get, list, post };
  };

  const lastDay = async () => {
    const [row] = await db
      .select({ at: max(platformAuditLogs.createdAt) })
      .from(platformAuditLogs);
    return (row?.at ?? new Date()).toISOString().slice(0, 10);
  };

  const newAdmin = () =>
    accounts.create({
      email: uniqueEmail('ops'),
      displayName: `Trâm ${randomUUID().slice(0, 6)}`,
      password: 'Quantri@2026',
    });

  it('AC1, AC4: a 7-day lock that deletes the message is one row, found by "Xóa tin" too', async () => {
    const d = await ownDay();
    const w = await kit.world();
    const c = await w.fileMessage(
      'Bán đề thi giữa kỳ có đáp án 50k',
      new Date(now!.getTime() - 20 * MINUTE),
    );
    const body: AdminReportActionRequest = {
      action: 'suspend',
      seen: { report_count: 2, message_exists: true },
      reason: 'cheating',
      message: 'Bán đề thi trong nhóm học là vi phạm quy tắc.',
      duration: '7d',
      delete_message: true,
      note: 'Tái phạm sau #23.',
    };
    await d.post(
      AdminReportRoutes.actions.replace(':caseNo', String(c.caseNo)),
      body,
    );

    const mine = await d.list(`actor=admin:${d.admin.id}`);
    expect(mine.total).toBe(1);
    expect(mine.items[0]).toEqual<AdminAuditItem>({
      id: expect.any(String),
      at: now!.toISOString(),
      actor: { kind: 'admin', id: String(d.admin.id), name: d.admin.name },
      action: 'USER_SUSPEND',
      duration: '7d',
      message_deleted: true,
      target: {
        type: 'user',
        id: String(w.khanh.id),
        username: w.khanh.username,
        profile: false,
      },
      case_no: c.caseNo,
      reason: 'cheating',
      message: 'Bán đề thi trong nhóm học là vi phạm quy tắc.',
      note: 'Tái phạm sau #23.',
      details: {
        until: new Date(now!.getTime() + 7 * 24 * HOUR).toISOString(),
        previous_until: null,
        reports_closed: 2,
        members_lost: null,
        from_owner: null,
        to_owner: null,
        old_name: null,
        new_name: null,
        email: null,
        display_name: null,
      },
    });

    const deletes = await d.list(
      `actor=admin:${d.admin.id}&action=MESSAGE_DELETE`,
    );
    expect(deletes.items.map((i) => i.id)).toEqual([mine.items[0]!.id]);
    expect(
      (await d.list(`actor=admin:${d.admin.id}&action=USER_UNSUSPEND`)).total,
    ).toBe(0);

    // The admin's name now; a purged account loses its name.
    await accounts.rename(d.admin.id, `${d.admin.name} Phạm`);
    await db
      .update(users)
      .set({ accountStatus: 'deleted', username: null })
      .where(eq(users.id, w.khanh.id));
    const [after] = (await d.list(`actor=admin:${d.admin.id}`)).items;
    expect(after!.actor).toEqual({
      kind: 'admin',
      id: String(d.admin.id),
      name: `${d.admin.name} Phạm`,
    });
    expect(after!.target).toMatchObject({ type: 'user', username: null });
  });

  it('AC2: an admin made in the CLI menu is a "Người vận hành (CLI)" row with the email, never the password', async () => {
    const d = await ownDay();
    const email = uniqueEmail('cli');
    const made = await accounts.create({
      email,
      displayName: `Hiếu ${randomUUID().slice(0, 6)}`,
      password: 'Matkhau@Bimat2026',
    });

    const res = await d
      .get(`actor=cli&action=ADMIN_CREATE&from=${d.today}&to=${d.today}`)
      .expect(200);
    expect(JSON.stringify(res.body)).not.toContain('Matkhau@Bimat2026');
    const row = (res.body as AdminAuditLogPage).items.find(
      (i) => i.target.type === 'admin' && i.target.id === made.id.toString(),
    );
    expect(row).toMatchObject({
      actor: { kind: 'cli' },
      action: 'ADMIN_CREATE',
      target: { type: 'admin', email },
      case_no: null,
      details: { email, display_name: made.displayName },
    });

    await accounts.rename(made.id, 'Nguyễn Ngọc Trâm ' + made.id);
    const [renamed] = (
      await d.list(
        `actor=cli&action=ADMIN_RENAME&from=${d.today}&to=${d.today}`,
      )
    ).items.filter((i) => i.target.id === made.id.toString());
    expect(renamed!.details).toMatchObject({
      old_name: made.displayName,
      new_name: 'Nguyễn Ngọc Trâm ' + made.id,
    });
  });

  it('AC3: no route changes or deletes a row', async () => {
    const d = await ownDay();
    const [row] = (await d.list(`actor=cli&from=${d.today}&to=${d.today}`))
      .items;
    for (const path of [
      AdminAuditLogRoutes.list,
      `${AdminAuditLogRoutes.list}/${row!.id}`,
    ])
      for (const verb of ['put', 'patch', 'delete'] as const) {
        const res = await request(app.getHttpServer())
          [verb](`/api/v1${path}`)
          .set('Cookie', d.cookie)
          .send({ note: 'sửa' });
        expect(res.status).toBe(404);
      }
  });

  it('a permanent lock hands the server on in a "Tự động" row; an unlock tells the end it came before', async () => {
    const d = await ownDay();
    const owner = await kit.person('Vũ');
    const heir = await kit.person('Trang');
    const name = `Soi kèo bóng đá ${randomUUID().slice(0, 4)}`;
    const server = await kit.serverWith(name, owner.id, [heir.id]);
    const userPath = (route: string, id: bigint) =>
      route.replace(':id', String(id));

    await d.post(userPath(AdminUserRoutes.suspend, owner.id), {
      seen: ACTIVE,
      reason: 'scam',
      duration: 'permanent',
    });
    const auto = await d.list(`actor=system&from=${d.today}&to=${d.today}`);
    expect(auto.items).toHaveLength(1);
    expect(auto.items[0]).toMatchObject({
      actor: { kind: 'system' },
      action: 'SERVER_OWNER_TRANSFER',
      target: { type: 'server', id: String(server.id), name, link: true },
      details: { from_owner: owner.username, to_owner: heir.username },
    });

    await d.post(userPath(AdminUserRoutes.suspend, heir.id), {
      seen: ACTIVE,
      reason: 'spam',
      duration: '7d',
    });
    const until = new Date(now!.getTime() + 7 * 24 * HOUR).toISOString();
    now = new Date(now!.getTime() + HOUR);
    await d.post(userPath(AdminUserRoutes.unsuspend, heir.id), {
      seen: {
        account_status: 'active',
        suspended_until: until,
        suspended: true,
      },
    });
    await d.post(userPath(AdminUserRoutes.unsuspend, owner.id), {
      seen: {
        account_status: 'active',
        suspended_until: null,
        suspended: true,
      },
    });
    const unlocks = await d.list(
      `actor=admin:${d.admin.id}&action=USER_UNSUSPEND`,
    );
    expect(
      unlocks.items.map((i) => [i.target.id, i.details.previous_until]),
    ).toEqual([
      [String(owner.id), null],
      [String(heir.id), until],
    ]);
  });

  it('"7 ngày qua" counts today in; from / to take whole Vietnam days; a bad range is 40001', async () => {
    const d = await ownDay(10, true);
    const ops = await newAdmin();
    const rename = async (at: Date) => {
      now = at;
      await accounts.rename(ops.id, `Trâm ${randomUUID().slice(0, 8)}`);
    };
    await rename(vn(d.today, 0.1)); // today 00:06
    await rename(vn(addDays(d.today, -6), 0.1));
    await rename(vn(addDays(d.today, -7), 23.9)); // 23:54 eight days back
    now = vn(d.today, 10);
    const mine = (q: string) =>
      d
        .list(`actor=cli&action=ADMIN_RENAME&${q}`)
        .then(
          (p) =>
            p.items.filter((i) => i.target.id === ops.id.toString()).length,
        );

    expect(await mine('range=today')).toBe(1);
    expect(await mine('range=7d')).toBe(2);
    expect(await mine('range=30d')).toBe(3);
    const eightBack = addDays(d.today, -7);
    expect(await mine(`from=${eightBack}&to=${eightBack}`)).toBe(1);

    for (const q of [
      `range=7d&from=${d.today}&to=${d.today}`,
      `from=${d.today}&to=${eightBack}`,
      `from=${d.today}`,
      'range=1y',
    ]) {
      const res = await d.get(q).expect(400);
      expect(res.body.code).toBe(ErrorCode.ValidationError);
    }
  });

  it('entry opens the page holding the row within the filter; outside it, the page asked for', async () => {
    const d = await ownDay(8);
    const ops = await newAdmin();
    for (let i = 0; i < 27; i++) {
      now = new Date(now!.getTime() + MINUTE);
      await accounts.rename(ops.id, `Trâm ${randomUUID().slice(0, 8)}`);
    }
    const filter = `actor=cli&action=ADMIN_RENAME&from=${d.today}&to=${d.today}&page_size=25`;
    const second = await d.list(`${filter}&page=2`);
    expect(second.total).toBe(27);
    const oldest = second.items.at(-1)!.id;

    const opened = await d.list(`${filter}&entry=${oldest}`);
    expect(opened).toMatchObject({ page: 2, entry: oldest, total: 27 });
    expect(opened.items.map((i) => i.id)).toContain(oldest);

    const first = (await d.list(filter)).items[3]!.id;
    expect(await d.list(`${filter}&entry=${first}`)).toMatchObject({
      page: 1,
      entry: first,
    });

    const outside = await d.list(
      `actor=system&from=${d.today}&to=${d.today}&entry=${oldest}`,
    );
    expect(outside).toMatchObject({ page: 1, entry: null });
  });
});

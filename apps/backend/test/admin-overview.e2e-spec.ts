import { randomInt, randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import {
  addDays,
  AdminOverviewRoutes,
  AdminUserRoutes,
  ErrorCode,
  type AdminKpiKey,
  type AdminOverview,
} from '@nezfocus/shared';
import { eq } from 'drizzle-orm';
import request from 'supertest';
import { Clock } from '../src/common/clock.js';
import { SnowflakeGenerator } from '../src/common/snowflake.js';
import { DB, type Db } from '../src/db/db.module.js';
import { soloSessions } from '../src/modules/study/solo.schema.js';
import {
  dailyStudyStats,
  userStudyStreaks,
} from '../src/modules/study/study.schema.js';
import { tasks } from '../src/modules/study/tasks/tasks.schema.js';
import { userDailyActivity } from '../src/modules/users/activity.schema.js';
import { ActivityRecorder } from '../src/modules/users/activity-recorder.js';
import { users } from '../src/modules/users/users.schema.js';
import { reportWorld, signInAdmin, type ReportWorld } from './admin-world.js';
import {
  completion,
  connectGateway,
  createTestApp,
  http,
  signInWithCode,
  uniqueEmail,
  uniqueUsername,
  type CapturingMailer,
} from './helpers.js';

const HOUR = 60 * 60 * 1000;
// A moment of a Vietnam day: `vn('2051-03-14', 23.5)` is 23:30 that day.
const vn = (day: string, hours: number) =>
  new Date(Date.parse(`${day}T00:00:00+07:00`) + hours * HOUR);

// REQ-ADMIN-02 (P4-A4.8 #182) through HTTP and Postgres; needs `pnpm dev:infra`. The database is
// shared and never emptied, so each test moves the clock to its own day decades ahead: nothing
// else has data there and the counts are exact.
describe('Admin overview (e2e)', () => {
  let app: INestApplication;
  let mailer: CapturingMailer;
  let db: Db;
  let kit: ReportWorld;
  let now: Date | null = null;

  beforeAll(async () => {
    ({ app, mailer } = await createTestApp((b) =>
      b.overrideProvider(Clock).useValue({ now: () => now ?? new Date() }),
    ));
    await app.listen(0);
    db = app.get(DB);
    kit = reportWorld(app, () => now ?? new Date());
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(() => {
    now = null;
  });

  // Slots of 200 days, one per test: the overview looks back 90 days, so two random days could
  // land close enough to count each other's accounts. The first slot is random for a used database.
  let slot = randomInt(0, 100);
  // A day of its own, at `hour` Vietnam time, and an admin signed in on it.
  const ownDay = async (hour = 22) => {
    const today = addDays(
      '2040-01-01',
      (slot++ % 100) * 200 + randomInt(0, 100),
    );
    now = vn(today, hour);
    const { cookie } = await signInAdmin(app);
    const get = async (range?: string) =>
      (
        await request(app.getHttpServer())
          .get(
            `/api/v1${AdminOverviewRoutes.overview}${range ? `?range=${range}` : ''}`,
          )
          .set('Cookie', cookie)
          .expect(200)
      ).body as AdminOverview;
    return { today, get, cookie };
  };

  // A completed account created at `created`; completed `completedAfter` ms later (null: never).
  const account = async (
    created: Date,
    completedAfter: number | null = HOUR,
  ) => {
    const p = await kit.person('Người');
    await db
      .update(users)
      .set({
        createdAt: created,
        accountCompletedAt:
          completedAfter === null
            ? null
            : new Date(created.getTime() + completedAfter),
      })
      .where(eq(users.id, p.id));
    return p.id;
  };

  const kpiOf = (o: AdminOverview, key: AdminKpiKey) =>
    o.kpi.items.find((k) => k.key === key)!;

  it('AC1: three accounts made today (Vietnam time) are 3 new today; an unfinished one is not', async () => {
    const { today, get } = await ownDay(23.75);
    for (const h of [0.25, 12, 23.5]) await account(vn(today, h));
    await account(vn(today, -0.02)); // 23:59 the day before
    await account(vn(today, 9), null); // never completed

    const o = await get('7d');

    expect(o.today).toBe(today);
    expect(o.cards.new_users_today).toBe(3);
    expect(o.cards.new_users).toBe(4);
    expect(o.points.at(-1)).toMatchObject({ from: today, new_users: 3 });
    expect(o.points.at(-2)).toMatchObject({ new_users: 1 });
    expect(o.computed_at).toBe(now!.toISOString());
  });

  it('AC2: a day with 20 Room minutes and 10 Solo minutes shows Room 20, Solo 10', async () => {
    const { today, get } = await ownDay();
    const id = await account(vn(addDays(today, -5), 8));
    const d = addDays(today, -2);
    await db.insert(dailyStudyStats).values({
      userId: id,
      localDate: d,
      timezone: 'Asia/Ho_Chi_Minh',
      focusedSeconds: 30 * 60 + 59,
      soloSeconds: 10 * 60,
    });

    const o = await get('7d');

    expect(o.points.find((p) => p.from === d)).toMatchObject({
      room_minutes: 20,
      solo_minutes: 10,
    });
    expect(o.cards.focused_minutes).toBe(30);
    expect(
      o.points.filter((p) => p.from !== d).every((p) => p.room_minutes === 0),
    ).toBe(true);
  });

  it('AC3: connecting at 23:30 on D and 00:10 on D+1 counts on both days, once in the range', async () => {
    const { today, get, cookie } = await ownDay();
    const id = await account(vn(addDays(today, -3), 8));
    const d = addDays(today, -2);
    const recorder = app.get(ActivityRecorder);
    now = vn(d, 23.5);
    await recorder.record(id);
    await recorder.record(id); // a reconnect the same day
    now = vn(addDays(d, 1), 1 / 6);
    await recorder.record(id);
    now = vn(today, 22);

    const rows = await db
      .select()
      .from(userDailyActivity)
      .where(eq(userDailyActivity.userId, id));
    expect(rows.map((r) => r.localDate).sort()).toEqual([d, addDays(d, 1)]);
    const o = await get('7d');
    expect(o.points.find((p) => p.from === d)!.active_users).toBe(1);
    expect(o.points.find((p) => p.from === addDays(d, 1))!.active_users).toBe(
      1,
    );
    expect(o.cards.active_users).toBe(1);
    // W2 "Hoạt động gần nhất" reads the same table.
    const user = await request(app.getHttpServer())
      .get(`/api/v1${AdminUserRoutes.one.replace(':id', String(id))}`)
      .set('Cookie', cookie)
      .expect(200);
    expect(user.body.last_active_on).toBe(addDays(d, 1));
  });

  it('AC4: 16 of 18 accounts completed within 24 hours is 16 / 18', async () => {
    const { today, get } = await ownDay();
    const made = vn(addDays(today, -10), 9);
    for (let i = 0; i < 16; i++) await account(made, 2 * HOUR);
    await account(made, null);
    await account(made, 30 * HOUR);
    await account(vn(today, 20), null); // not 24 hours old yet: not judged

    const k = kpiOf(await get(), 'account_completion');

    expect(k).toMatchObject({
      numerator: 16,
      denominator: 18,
      target: 0.7,
      insufficient: false,
    });
    expect(k.value).toBeCloseTo(16 / 18);
  });

  it('AC5: 90 days are 13 weeks back from today, the oldest of 6 days; KPI unchanged', async () => {
    const { today, get } = await ownDay();
    await account(vn(addDays(today, -1), 9));

    const ninety = await get('90d');
    const thirty = await get('30d');

    expect(ninety.bucket).toBe('week');
    expect(ninety.points).toHaveLength(13);
    expect(ninety.points[0]).toMatchObject({
      from: addDays(today, -89),
      to: addDays(today, -84),
    });
    expect(ninety.points.at(-1)).toMatchObject({
      from: addDays(today, -6),
      to: today,
    });
    expect(ninety.kpi).toEqual(thirty.kpi);
    expect(thirty.points).toHaveLength(30);
    expect(thirty.from).toBe(addDays(today, -29));
  });

  it('KPI: activation, weekly minutes, D7, streak, group ratio and tasks as CR-29 counts them', async () => {
    const { today, get } = await ownDay(12);
    const ids = app.get(SnowflakeGenerator);
    const u1Made = vn(addDays(today, -10), 10);
    const u1 = await account(u1Made);
    const u2 = await account(vn(addDays(today, -3), 10));
    await account(vn(today, 8)); // under 24 hours: left out of activation

    // Activation: u1 studied 20 minutes within a day of joining; u2 only after 30 hours.
    const solo = (userId: bigint, startedAt: Date, seconds: number) =>
      db.insert(soloSessions).values({
        id: ids.next(),
        userId,
        focusMin: 25,
        shortBreakMin: 5,
        status: 'ended',
        startedAt,
        endedAt: startedAt,
        focusedSeconds: seconds,
      });
    await solo(u1, new Date(u1Made.getTime() + HOUR), 20 * 60);
    await solo(u2, vn(addDays(today, -2), 16), 30 * 60);

    // The last 7 days: u2 50 Room + 10 Solo minutes; u1's study before that does not count.
    await db.insert(dailyStudyStats).values([
      {
        userId: u2,
        localDate: addDays(today, -1),
        timezone: 'Asia/Ho_Chi_Minh',
        focusedSeconds: 3600,
        soloSeconds: 600,
      },
      {
        userId: u1,
        localDate: addDays(today, -8),
        timezone: 'Asia/Ho_Chi_Minh',
        focusedSeconds: 1200,
        soloSeconds: 0,
      },
    ]);
    // Active this week: both; u1 on day 7 after joining (today − 3).
    await db.insert(userDailyActivity).values([
      { userId: u1, localDate: addDays(today, -3) },
      { userId: u2, localDate: addDays(today, -1) },
    ]);
    // Streak: u1's run reaches yesterday; u2's stopped.
    await db.insert(userStudyStreaks).values([
      {
        userId: u1,
        currentStreakDays: 4,
        longestStreakDays: 4,
        lastQualifiedDate: addDays(today, -1),
      },
      {
        userId: u2,
        currentStreakDays: 3,
        longestStreakDays: 3,
        lastQualifiedDate: addDays(today, -3),
      },
    ]);
    // Tasks by u1: on time, overdue, done late; one not due yet does not count.
    const server = await kit.serverWith('Lớp tổng quan', u1, []);
    const task = (
      dueAt: Date,
      status: number,
      completedAt: Date | null = null,
    ) =>
      db.insert(tasks).values({
        id: ids.next(),
        channelId: server.channelId,
        serverId: server.id,
        title: `Việc ${randomUUID().slice(0, 4)}`,
        titleSearch: 'viec',
        status,
        dueAt,
        createdBy: u1,
        completedAt,
      });
    await task(vn(today, -10), 2, vn(today, -20));
    await task(vn(today, -30), 0);
    await task(vn(today, -10), 2, vn(today, -5));
    await task(vn(addDays(today, 5), 9), 0);

    const o = await get();
    const k = (key: AdminKpiKey) => {
      const { numerator, denominator } = kpiOf(o, key);
      return [numerator, denominator];
    };

    expect(o.kpi.cohort).toEqual({
      size: 3,
      from: addDays(today, -29),
      to: today,
    });
    expect(k('activation')).toEqual([1, 2]);
    expect(k('weekly_minutes')).toEqual([60, 2]);
    expect(kpiOf(o, 'weekly_minutes').value).toBe(30);
    expect(k('d7_retention')).toEqual([1, 1]);
    expect(k('streak3')).toEqual([1, 3]);
    expect(k('group_ratio')).toEqual([50, 60]);
    expect(kpiOf(o, 'group_ratio').target).toBeNull();
    expect(k('task_completion')).toEqual([1, 3]);
  });

  it('an empty cohort is "Chưa đủ dữ liệu"; another range is 40001', async () => {
    const { get, cookie } = await ownDay();

    const o = await get();

    expect(o.kpi.cohort.size).toBe(0);
    expect(o.kpi.items.every((k) => k.insufficient && k.value === null)).toBe(
      true,
    );
    expect(
      o.points.every((p) => p.active_users === 0 && p.new_users === 0),
    ).toBe(true);
    const res = await request(app.getHttpServer())
      .get(`/api/v1${AdminOverviewRoutes.overview}?range=1y`)
      .set('Cookie', cookie)
      .expect(400);
    expect(res.body.code).toBe(ErrorCode.ValidationError);
  });

  it('cards: "Cần admin xử lý" and "đang chờ tất cả" are the queue counts', async () => {
    const { get, cookie } = await ownDay();
    const counts = (
      await request(app.getHttpServer())
        .get('/api/v1/admin/reports/counts')
        .set('Cookie', cookie)
        .expect(200)
    ).body as { needs_admin: number; open: number };

    const o = await get();

    expect(o.cards).toMatchObject({
      needs_admin: counts.needs_admin,
      open_all: counts.open,
    });
  });

  it("IDENTIFY over the real Gateway writes today's row", async () => {
    const s = await signInWithCode(app, mailer, uniqueEmail());
    await http(app)
      .post('/auth/complete-account')
      .auth(s.access_token, { type: 'bearer' })
      .send(completion(uniqueUsername()))
      .expect(200);
    const gw = await connectGateway(app, s.access_token);
    gw.close();

    // The write is not awaited by IDENTIFY.
    const rowsOf = () =>
      db
        .select()
        .from(userDailyActivity)
        .where(eq(userDailyActivity.userId, BigInt(s.user.id)));
    let rows = await rowsOf();
    for (let i = 0; i < 20 && !rows.length; i++) {
      await new Promise((r) => setTimeout(r, 50));
      rows = await rowsOf();
    }
    expect(rows).toHaveLength(1);
  });
});

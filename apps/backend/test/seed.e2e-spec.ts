import { randomInt } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Permission, groupBoardTasks } from '@nezfocus/shared';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { SnowflakeGenerator } from '../src/common/snowflake.js';
import { DB, type Db } from '../src/db/db.module.js';
import { runSeeds } from '../src/db/seed.js';
import { SAMPLE_SERVERS } from '../src/modules/servers/servers.seed.js';
import { StudyStatsService } from '../src/modules/study/study-stats.service.js';
import { TasksService } from '../src/modules/study/tasks/tasks.service.js';
import { DmService } from '../src/modules/channels/dm.service.js';
import { ReadStatesService } from '../src/modules/messaging/read-states.service.js';
import { InboxService } from '../src/modules/notifications/inbox.js';
import { notifications } from '../src/modules/notifications/notifications.schema.js';
import {
  channelPermissionOverwrites,
  channels,
  roles,
  serverMemberRoles,
  serverMembers,
  servers,
} from '../src/modules/servers/servers.schema.js';
import { DEV_PASSWORD, SAMPLE_USERS } from '../src/modules/users/users.seed.js';
import { users, userSettings } from '../src/modules/users/users.schema.js';
import {
  CapturingMailer,
  createTestApp,
  device,
  http,
  signInWithCode,
  uniqueEmail,
} from './helpers.js';

// P0-7 against the real dev schema. Needs `pnpm dev:infra`.
describe('db:seed (e2e)', () => {
  let app: INestApplication;
  let mailer: CapturingMailer;
  let db: Db;

  beforeAll(async () => {
    ({ app, mailer } = await createTestApp());
    db = app.get(DB);
  });

  afterAll(async () => {
    await app.close();
  });

  const seed = () =>
    runSeeds({ db, ids: app.get(SnowflakeGenerator), now: new Date() });

  const sampleRows = () =>
    db
      .select({ username: users.username })
      .from(users)
      .where(
        inArray(
          users.username,
          SAMPLE_USERS.map((u) => u.username),
        ),
      );

  it('creates every sample account once, keeps accounts people made, and An can sign in', async () => {
    const own = await signInWithCode(app, mailer, uniqueEmail('thu'));

    await seed();
    await seed();

    const rows = await sampleRows();
    expect(rows.map((r) => r.username).sort()).toEqual(
      SAMPLE_USERS.map((u) => u.username).sort(),
    );
    const settings = await db
      .select({ userId: userSettings.userId })
      .from(userSettings)
      .innerJoin(users, eq(users.id, userSettings.userId))
      .where(
        inArray(
          users.username,
          SAMPLE_USERS.map((u) => u.username),
        ),
      );
    expect(settings).toHaveLength(SAMPLE_USERS.length);

    const [kept] = await db
      .select({ id: users.id })
      .from(users)
      .where(inArray(users.id, [BigInt(own.user.id)]));
    expect(kept).toBeDefined();

    const signedIn = await http(app)
      .post('/auth/login')
      .set(
        'X-Forwarded-For',
        `198.51.${randomInt(0, 256)}.${randomInt(1, 255)}`,
      )
      .send({
        email: 'an.nguyen@gmail.com',
        password: DEV_PASSWORD,
        device: device(),
      })
      .expect(200);
    expect(signedIn.body.user).toMatchObject({
      username: 'an.nguyen',
      display_name: 'An',
      account_completed: true,
      deletion_scheduled_at: null,
    });
  });

  it('adds the sample servers once; An owns "Ôn thi Giải tích 2", a Study Server welcoming in #chao-mung', async () => {
    await seed();
    await seed();

    const [an] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, 'an.nguyen'));
    const owned = await db
      .select()
      .from(servers)
      .where(
        and(
          eq(servers.ownerId, an!.id),
          inArray(
            servers.name,
            SAMPLE_SERVERS.map((s) => s.name),
          ),
        ),
      );
    expect(owned.map((s) => s.name).sort()).toEqual(
      SAMPLE_SERVERS.map((s) => s.name).sort(),
    );

    const study = owned.find((s) => s.name === 'Ôn thi Giải tích 2')!;
    expect(study.template).toBe('study_server');
    const [welcome] = await db
      .select({ name: channels.name })
      .from(channels)
      .where(eq(channels.id, study.systemChannelId!));
    expect(welcome!.name).toBe('chao-mung');
    const members = await db
      .select({ userId: serverMembers.userId })
      .from(serverMembers)
      .where(eq(serverMembers.serverId, study.id));
    expect(members).toHaveLength(SAMPLE_USERS.length);
    const [lead] = await db
      .select({ name: roles.name })
      .from(serverMemberRoles)
      .innerJoin(roles, eq(roles.id, serverMemberRoles.roleId))
      .where(
        and(
          eq(serverMemberRoles.serverId, study.id),
          eq(serverMemberRoles.userId, an!.id),
        ),
      );
    expect(lead!.name).toBe('Trưởng nhóm');

    // Spec 08 › Quy ước chung: the sample roles, highest first, and who holds them.
    const held = await db
      .select({
        role: roles.name,
        position: roles.position,
        user: users.username,
      })
      .from(roles)
      .leftJoin(serverMemberRoles, eq(serverMemberRoles.roleId, roles.id))
      .leftJoin(users, eq(users.id, serverMemberRoles.userId))
      .where(eq(roles.serverId, study.id));
    const holders = (role: string) =>
      held
        .filter((h) => h.role === role)
        .map((h) => h.user)
        .sort();
    expect(holders('Quản trị')).toEqual(['tuan.hoang']);
    expect(holders('Trưởng nhóm')).toEqual(['an.nguyen', 'binh.tran']);
    expect(holders('Điều phối phòng học')).toEqual(['chi.le']);
    // Order, not numbers: a dev DB keeps gaps from roles made and deleted by hand.
    expect([
      ...new Set(
        [...held].sort((a, b) => a.position - b.position).map((h) => h.role),
      ),
    ]).toEqual(['@everyone', 'Điều phối phòng học', 'Trưởng nhóm', 'Quản trị']);

    // SRS 8.5.3: #thong-bao denies @everyone SEND_MESSAGES on its own, once.
    const news = await db
      .select({
        synced: channels.permissionsSynced,
        target: channelPermissionOverwrites.targetId,
        deny: channelPermissionOverwrites.deny,
      })
      .from(channels)
      .innerJoin(
        channelPermissionOverwrites,
        eq(channelPermissionOverwrites.channelId, channels.id),
      )
      .where(
        and(eq(channels.serverId, study.id), eq(channels.name, 'thong-bao')),
      );
    expect(news).toEqual([
      { synced: false, target: study.id, deny: Permission.SEND_MESSAGES },
    ]);
  });

  it('gives An the sample minutes of 04 › Thống kê mẫu, once', async () => {
    await seed();
    await seed();
    const [an] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, 'an.nguyen'));
    const study = app.get(StudyStatsService);
    const week = await study.stats(an!.id, {
      view: 'week',
      date: '2026-10-18',
    });
    expect(week).toMatchObject({
      total_minutes: 275, // 4 giờ 35 phút
      room_minutes: 200,
      solo_minutes: 75,
      longest_streak_days: 14,
    });
    expect(week.days.map((d) => d.focused_minutes)).toEqual([
      0, 50, 40, 35, 60, 45, 45,
    ]);
    // ≥: the dev database may hold minutes An studied by hand; the seed never overwrites them.
    expect(week.all_time_minutes).toBeGreaterThanOrEqual(86 * 60 + 12);
    expect(week.first_date! < '2025-12-01').toBe(true);
    const month = await study.stats(an!.id, {
      view: 'month',
      date: '2026-10-18',
    });
    expect(month).toMatchObject({ total_minutes: 505, solo_minutes: 135 });
    const september = await study.stats(an!.id, {
      view: 'month',
      date: '2026-09-01',
    });
    expect(
      september.days.slice(0, 18).reduce((n, d) => n + d.focused_minutes, 0),
    ).toBe(550); // 9 giờ 10 phút
  });

  it('02 S-HOME-03 task-board: #viec-nhom of Ôn thi Giải tích 2 has its board on and the sample tasks', async () => {
    await seed();
    await seed();
    const [an] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, 'an.nguyen'));
    const [board] = await db
      .select({ id: channels.id, on: channels.taskBoardEnabled })
      .from(channels)
      .innerJoin(servers, eq(servers.id, channels.serverId))
      .where(
        and(
          eq(servers.ownerId, an!.id),
          eq(servers.name, 'Ôn thi Giải tích 2'),
          eq(channels.name, 'viec-nhom'),
        ),
      )
      .orderBy(asc(servers.createdAt))
      .limit(1);
    expect(board!.on).toBe(true);
    const list = await app.get(TasksService).list(an!.id, board!.id, {});
    const g = groupBoardTasks([...list.open, ...list.done]);
    // ⊇ in order: the dev database may hold tasks made by hand; the seed never touches them.
    const titles = (ts: { title: string }[], sample: string[]) =>
      ts.map((t) => t.title).filter((t) => sample.includes(t));
    const doing = ['Giải đề giữa kỳ 2024'];
    const todo = [
      'Đọc tài liệu chương 5',
      'Ôn chương 4 — tích phân bội',
      'Nộp báo cáo giữa kỳ',
      'Làm slide thuyết trình',
    ];
    const done = [
      'Tóm tắt chương 3 — đạo hàm riêng',
      'Đặt phòng thư viện cho buổi ôn',
      'Lập lịch ôn tập',
      'Tạo kênh tài liệu',
    ];
    expect(titles(g.doing, doing)).toEqual(doing);
    expect(titles(g.todo, todo)).toEqual(todo);
    expect(titles(g.done, done)).toEqual(done);
  });

  it("09 › An's DMs: Chi, Bình, Tuấn, Minh, newest first; only Chi's is unread", async () => {
    await seed();
    await seed();
    const [an] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, 'an.nguyen'));
    const dms = await app.get(DmService).openFor(an!.id);
    expect(dms.map((d) => d.recipient.username)).toEqual([
      'chi.le',
      'binh.tran',
      'tuan.hoang',
      'minh.do',
    ]);
    const states = await app.get(ReadStatesService).forReady(an!.id);
    const unread = dms.filter((d) => {
      const s = states.find((r) => r.channel_id === d.id);
      return s?.last_read_message_id !== d.last_message_id;
    });
    expect(unread.map((d) => d.recipient.username)).toEqual(['chi.le']);
  });

  it("#305 06 › An's inbox: an item per seeded source, all listed; the fresh mentions and Giang's request unread", async () => {
    await seed();
    await seed();
    const [an] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, 'an.nguyen'));
    const stored = await db
      .select({ id: notifications.id })
      .from(notifications)
      .where(eq(notifications.userId, an!.id));
    const page = await app.get(InboxService).page(an!.id);

    // Nothing points at a source the inbox cannot show (REQ-NOTIF-05 "Gỡ khi nguồn biến mất").
    expect(page.items).toHaveLength(stored.length);
    // task_reminder depends on the hour; reports_pending on the report seed, which skips when
    // e2e rows already hold case numbers #1…#69 (CI runs the other files first).
    const required = [
      'friend_request',
      'mention',
      'missed_call',
      'task_assigned',
    ];
    const optional = ['reports_pending', 'task_reminder'];
    const types = [...new Set(page.items.map((i) => i.type))];
    expect(types.filter((t) => required.includes(t)).sort()).toEqual(required);
    expect(
      types.filter((t) => !required.includes(t) && !optional.includes(t)),
    ).toEqual([]);
    const unread = page.items.filter((i) => !i.read);
    expect(unread.map((i) => i.type).sort()).toEqual([
      'friend_request',
      'mention',
      'mention',
    ]);
    expect(page.unread_count).toBe(3);
    // Newest first: the two fresh mentions (Chi after Dũng) lead, bar a reminder that fell due just now.
    const untimed = page.items.filter((i) => i.type !== 'task_reminder');
    expect(untimed.slice(0, 2).map((i) => i.type)).toEqual([
      'mention',
      'mention',
    ]);
  });
});

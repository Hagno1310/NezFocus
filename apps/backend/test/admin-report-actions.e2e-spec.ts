import { randomInt } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import {
  AdminReportRoutes,
  ErrorCode,
  type AdminReportActionRequest,
  type AdminReportDetail,
} from '@nezfocus/shared';
import { and, eq } from 'drizzle-orm';
import request from 'supertest';
import { Clock } from '../src/common/clock.js';
import { SnowflakeGenerator } from '../src/common/snowflake.js';
import { DB, type Db } from '../src/db/db.module.js';
import { platformAuditLogs } from '../src/modules/admin/admin.schema.js';
import { messages } from '../src/modules/messaging/messages.schema.js';
import { notifications } from '../src/modules/notifications/notifications.schema.js';
import { auditLogs } from '../src/modules/safety/audit-log.schema.js';
import { reportTargets } from '../src/modules/safety/reports.schema.js';
import { ReportsService } from '../src/modules/safety/reports.service.js';
import {
  roles,
  serverMemberRoles,
  servers,
} from '../src/modules/servers/servers.schema.js';
import { users } from '../src/modules/users/users.schema.js';
import { KeyValueStore } from '../src/redis/key-value-store.js';
import { MembersRepository } from '../src/modules/servers/members.repository.js';
import { ServersRepository } from '../src/modules/servers/servers.repository.js';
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

const START = new Date('2026-10-19T14:46:00.000Z'); // 21:46 in Hà Nội (spec W1)
const PASSWORD = completion('x').password;
const randomIp = () => `203.0.${randomInt(0, 256)}.${randomInt(1, 255)}`;

// REQ-ADMIN-03 actions, REQ-SAFE-02, REQ-ADMIN-05 (P4-A4.2 #176) through HTTP and Postgres;
// needs `pnpm dev:infra`. Each test builds its own world (shared database).
describe('Admin report actions (e2e)', () => {
  let app: INestApplication;
  let mailer: CapturingMailer;
  let db: Db;
  let ids: SnowflakeGenerator;
  let kit: ReportWorld;
  let cookie: string;
  let admin: { id: bigint; name: string };
  let now = START;

  beforeAll(async () => {
    ({ app, mailer } = await createTestApp((b) =>
      b.overrideProvider(Clock).useValue({ now: () => now }),
    ));
    db = app.get(DB);
    ids = app.get(SnowflakeGenerator);
    kit = reportWorld(app, () => now);
    ({ admin, cookie } = await signInAdmin(app));
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    now = START;
  });

  const act = (caseNo: number, body: AdminReportActionRequest) =>
    request(app.getHttpServer())
      .post(
        `/api/v1${AdminReportRoutes.actions.replace(':caseNo', String(caseNo))}`,
      )
      .set('Cookie', cookie)
      .send(body);
  const twoReports = { report_count: 2, message_exists: true };

  const logsOf = (reportTargetId: bigint) =>
    db
      .select()
      .from(platformAuditLogs)
      .where(eq(platformAuditLogs.reportTargetId, reportTargetId));
  const itemsOf = (userId: bigint, type: string) =>
    db
      .select()
      .from(notifications)
      .where(
        and(eq(notifications.userId, userId), eq(notifications.type, type)),
      );
  const userRow = async (id: bigint) =>
    (await db.select().from(users).where(eq(users.id, id)))[0]!;
  const messageRow = async (id: bigint) =>
    (await db.select().from(messages).where(eq(messages.id, id)))[0]!;
  const targetRow = async (id: bigint) =>
    (await db.select().from(reportTargets).where(eq(reportTargets.id, id)))[0]!;

  // A completed account that signs in with a password: the person a lock is tested on.
  const realAccount = async () => {
    const email = uniqueEmail('khanh');
    const dev = device();
    const session = await signInWithCode(app, mailer, email, dev);
    await http(app)
      .post('/auth/complete-account')
      .auth(session.access_token, { type: 'bearer' })
      .send({ ...completion(uniqueUsername()), display_name: 'Khánh' })
      .expect(200);
    return {
      id: BigInt(session.user.id),
      email,
      token: session.access_token,
      refreshToken: session.refresh_token,
    };
  };
  const login = (email: string) =>
    http(app)
      .post('/auth/login')
      .set('X-Forwarded-For', randomIp())
      .send({ email, password: PASSWORD, device: device() });

  // Khánh's message in An's server, reported by Hà and Mai 20 minutes ago.
  const messageCase = async (subjectId?: bigint) => {
    const w = await kit.world();
    const khanh = subjectId
      ? { id: subjectId, username: (await userRow(subjectId)).username! }
      : w.khanh;
    const messageId = await kit.message(
      w.server.channelId,
      khanh.id,
      'Bán đề thi giữa kỳ có đáp án 50k',
    );
    const at = new Date(now.getTime() - 20 * MINUTE);
    const c = await kit.file({
      targetId: messageId,
      serverId: w.server.id,
      channelId: w.server.channelId,
      subjectId: khanh.id,
      at,
      evidence: kit.messageEvidence(
        w.server.channelId,
        messageId,
        khanh,
        'Bán đề thi giữa kỳ có đáp án 50k',
        at,
      ),
      reports: [
        { reporterId: w.ha.id, reason: 'cheating' },
        { reporterId: w.mai.id, reason: 'scam' },
      ],
    });
    return { ...w, khanh, messageId, ...c };
  };

  it('ADMIN-03 AC2: deleting the message closes the case, tells each reporter and logs one row', async () => {
    const c = await messageCase();

    const res = await act(c.caseNo, {
      action: 'delete_message',
      seen: twoReports,
      note: 'Bán đề lần 2',
    }).expect(200);

    const d = res.body as AdminReportDetail;
    expect(d.status).toBe('handled');
    expect(d.receipt).toMatchObject({
      by: { kind: 'admin', id: String(admin.id), name: admin.name },
      via: 'admin',
      actions: [{ type: 'delete_message' }],
      note: 'Bán đề lần 2',
      audit_log_id: expect.any(String),
    });
    expect((await messageRow(c.messageId)).deletedAt).not.toBeNull();
    expect(await itemsOf(c.ha.id, 'report_reviewed')).toHaveLength(1);
    expect(await itemsOf(c.mai.id, 'report_reviewed')).toHaveLength(1);
    const logs = await logsOf(c.id);
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({
      adminId: admin.id,
      actionType: 'MESSAGE_DELETE',
      targetType: 'message',
      targetId: c.messageId,
      details: { user_id: String(c.khanh.id) },
      note: 'Bán đề lần 2',
    });
    // The server's Báo cáo tab: "Đội ngũ NezFocus đã xóa tin · {giờ}", no admin name.
    const tab = await app
      .get(ReportsService)
      .list(c.an.id, c.server.id, { status: 'handled', limit: 50 });
    expect(tab.targets.find((t) => t.id === String(c.id))?.result).toEqual({
      handled_by: { kind: 'admin' },
      handled_via: 'admin',
      handled_at: now.toISOString(),
      actions: [expect.objectContaining({ type: 'delete_message' })],
    });
  });

  it('SAFE-02 AC1, AC5: a 7-day lock ends every session; signing in answers 40308 with the reason only', async () => {
    const khanh = await realAccount();
    const c = await messageCase(khanh.id);

    await act(c.caseNo, {
      action: 'suspend',
      seen: twoReports,
      reason: 'scam',
      message: 'Đừng bán đề nữa.',
      duration: '7d',
      note: 'Ghi chú nội bộ',
    }).expect(200);

    const probe = await http(app)
      .get('/e2e-probe')
      .auth(khanh.token, { type: 'bearer' })
      .expect(401);
    expect(probe.body).toMatchObject({ code: 40100, reason: 'suspended' });
    const refreshed = await http(app)
      .post('/auth/refresh')
      .send({ refresh_token: khanh.refreshToken })
      .expect(401);
    expect(refreshed.body).toMatchObject({ code: 40100, reason: 'suspended' });
    const refused = await login(khanh.email).expect(403);
    expect(refused.body).toMatchObject({
      code: ErrorCode.AccountSuspended,
      suspension: {
        until: new Date(START.getTime() + 7 * DAY).toISOString(),
        reason: 'scam',
        message: 'Đừng bán đề nữa.',
      },
    });
    // Never the reporters, the evidence, the note or the admin.
    const said = JSON.stringify(refused.body);
    for (const hidden of [c.ha.username, 'Ghi chú nội bộ', admin.name])
      expect(said).not.toContain(hidden);
    // The message stays (no "Xóa cả tin"); the case says how long.
    expect((await messageRow(c.messageId)).deletedAt).toBeNull();
    expect((await targetRow(c.id)).actions).toEqual([
      {
        type: 'suspend',
        duration: '7d',
        until: new Date(START.getTime() + 7 * DAY).toISOString(),
      },
    ]);

    now = new Date(START.getTime() + 7 * DAY + 1000);
    await login(khanh.email).expect(200);
  });

  it('SAFE-02 AC4: a timed lock leaves the Owner as is', async () => {
    const c = await messageCase();
    const owned = await kit.serverWith('Nhóm của Khánh', c.khanh.id, [c.ha.id]);

    await act(c.caseNo, {
      action: 'suspend',
      seen: twoReports,
      reason: 'spam',
      duration: '30d',
    }).expect(200);

    const [s] = await db.select().from(servers).where(eq(servers.id, owned.id));
    expect(s).toMatchObject({ ownerId: c.khanh.id, deletedAt: null });
  });

  it('SAFE-02 AC3: a permanent lock hands each server to the senior member; an empty one is deleted', async () => {
    const c = await messageCase();
    const [early, senior, leaving, locked] = await Promise.all([
      kit.person('Sớm'),
      kit.person('Trưởng nhóm'),
      kit.person('Chờ xóa', 'pending_deletion'),
      kit.person('Bị khóa'),
    ]);
    await db
      .update(users)
      .set({ suspendedAt: START, suspendedUntil: null })
      .where(eq(users.id, locked.id));
    const s = await kit.serverWith('Nhóm của Khánh', c.khanh.id, [early.id]);
    // Joined later than "Sớm", but holds a role; the two above them may not own a server.
    for (const [who, position] of [
      [senior, 2],
      [leaving, 5],
      [locked, 5],
    ] as const) {
      const roleId = ids.next();
      await db.insert(roles).values({
        id: roleId,
        serverId: s.id,
        name: `r${position}`,
        position,
      });
      await kit.join(s.id, who.id);
      await db
        .insert(serverMemberRoles)
        .values({ serverId: s.id, userId: who.id, roleId });
    }
    const alone = await kit.serverWith('Chỉ mình Khánh', c.khanh.id, []);

    await act(c.caseNo, {
      action: 'suspend',
      seen: twoReports,
      reason: 'scam',
      duration: 'permanent',
    }).expect(200);

    const [handed] = await db
      .select()
      .from(servers)
      .where(eq(servers.id, s.id));
    expect(handed!.ownerId).toBe(senior.id);
    const [gone] = await db
      .select()
      .from(servers)
      .where(eq(servers.id, alone.id));
    expect(gone!.deletedAt).not.toBeNull();
    const serverLog = await db
      .select()
      .from(auditLogs)
      .where(
        and(
          eq(auditLogs.serverId, s.id),
          eq(auditLogs.actionType, 'SERVER_OWNER_TRANSFER'),
        ),
      );
    expect(serverLog).toHaveLength(1);
    // 08 S-SET-08 A1: neither can be picked as the Owner by hand.
    const members = await app.get(MembersRepository).list(s.id);
    expect(
      members
        .filter((m) => !m.canOwn)
        .map((m) => m.userId)
        .sort(),
    ).toEqual([c.khanh.id, leaving.id, locked.id].sort());
    const automatic = (await logsOf(c.id)).filter((l) => l.adminId === null);
    expect(automatic).toEqual([
      expect.objectContaining({
        actionType: 'SERVER_OWNER_TRANSFER',
        targetType: 'server',
        targetId: s.id,
        details: expect.objectContaining({ to_user_id: String(senior.id) }),
      }),
    ]);
    expect((await itemsOf(senior.id, 'owner_transferred'))[0]!.data).toEqual({
      actor_id: String(c.khanh.id),
      server_id: String(s.id),
      auto: true,
    });
  });

  it('ADMIN-03 AC4: a permanent lock with "Xóa cả tin" deletes and locks in one decision, one row', async () => {
    const c = await messageCase();

    await act(c.caseNo, {
      action: 'suspend',
      seen: twoReports,
      reason: 'cheating',
      duration: 'permanent',
      delete_message: true,
    }).expect(200);

    expect((await messageRow(c.messageId)).deletedAt).not.toBeNull();
    expect(await userRow(c.khanh.id)).toMatchObject({
      suspendedAt: START,
      suspendedUntil: null,
      suspensionReason: 'cheating',
    });
    expect((await targetRow(c.id)).actions).toEqual([
      { type: 'delete_message' },
      { type: 'suspend', duration: 'permanent', until: null },
    ]);
    const mine = (await logsOf(c.id)).filter((l) => l.adminId !== null);
    expect(mine).toHaveLength(1);
    expect(mine[0]).toMatchObject({
      actionType: 'USER_SUSPEND',
      targetType: 'user',
      targetId: c.khanh.id,
      details: expect.objectContaining({
        duration: 'permanent',
        until: null,
        message_deleted: true,
      }),
    });
  });

  it('ADMIN-03 AC9: a new lock replaces the old one, counted from the moment of confirming', async () => {
    const c = await messageCase();
    const old = new Date('2026-10-22T02:00:00.000Z'); // 22/10 09:00
    await db
      .update(users)
      .set({
        suspendedAt: new Date(START.getTime() - DAY),
        suspendedUntil: old,
      })
      .where(eq(users.id, c.khanh.id));

    await act(c.caseNo, {
      action: 'suspend',
      seen: twoReports,
      reason: 'scam',
      duration: '7d',
    }).expect(200);

    // 26/10 21:46
    expect((await userRow(c.khanh.id)).suspendedUntil).toEqual(
      new Date('2026-10-26T14:46:00.000Z'),
    );
    const [log] = (await logsOf(c.id)).filter((l) => l.adminId !== null);
    expect(log!.details).toMatchObject({ previous_until: old.toISOString() });
  });

  it('ADMIN-03 AC3: resetting a profile clears it, uses the username and tells them why', async () => {
    const w = await kit.world();
    await db
      .update(users)
      .set({ displayName: 'Khánh đẹp trai', bio: 'Bán đề 50k' })
      .where(eq(users.id, w.khanh.id));
    const at = new Date(now.getTime() - 5 * MINUTE);
    const c = await kit.file({
      targetType: 'user',
      targetId: w.khanh.id,
      serverId: w.server.id,
      subjectId: w.khanh.id,
      at,
      evidence: {
        kind: 'user',
        taken_at: at.toISOString(),
        user: {
          id: String(w.khanh.id),
          username: w.khanh.username,
          display_name: 'Khánh đẹp trai',
          avatar: null,
          bio: 'Bán đề 50k',
        },
      },
      reports: [{ reporterId: w.ha.id, reason: 'offensive_profile' }],
    });

    await act(c.caseNo, {
      action: 'reset_profile',
      seen: { report_count: 1, message_exists: null },
      reason: 'offensive_profile',
      message: 'Hồ sơ có nội dung quảng cáo.',
    }).expect(200);

    expect(await userRow(w.khanh.id)).toMatchObject({
      displayName: w.khanh.username,
      bio: null,
      avatarKey: null,
    });
    expect((await itemsOf(w.khanh.id, 'profile_reset'))[0]!.data).toEqual({
      reason: 'offensive_profile',
      message: 'Hồ sơ có nội dung quảng cáo.',
    });
    expect((await logsOf(c.id))[0]).toMatchObject({
      actionType: 'PROFILE_RESET',
      targetType: 'user',
      details: { user_id: String(w.khanh.id), reason: 'offensive_profile' },
    });
  });

  it('ADMIN-03 AC1: a case a moderator closed, or is closing now, answers 40901 and changes nothing', async () => {
    const closed = await messageCase();
    await db
      .update(reportTargets)
      .set({
        status: 'dismissed',
        handledBy: closed.an.id,
        handledVia: 'reports',
        handledAt: START,
        actions: [{ type: 'dismiss' }],
      })
      .where(eq(reportTargets.id, closed.id));
    const res = await act(closed.caseNo, {
      action: 'delete_message',
      seen: twoReports,
    }).expect(409);
    expect(res.body.code).toBe(ErrorCode.Conflict);

    const busy = await messageCase();
    const store = app.get(KeyValueStore);
    await store.setIfAbsent(`report-acting:${busy.id}`, String(busy.an.id), 60);
    try {
      await act(busy.caseNo, {
        action: 'delete_message',
        seen: twoReports,
      }).expect(409);
    } finally {
      await store.delete(`report-acting:${busy.id}`);
    }
    expect((await messageRow(busy.messageId)).deletedAt).toBeNull();
    expect(await logsOf(busy.id)).toEqual([]);
    expect((await targetRow(busy.id)).status).toBe('open');
  });

  it('answers 40909 when a report came in or the message went since the admin looked', async () => {
    const c = await messageCase();

    const late = await act(c.caseNo, {
      action: 'suspend',
      seen: { report_count: 1, message_exists: true },
      reason: 'scam',
      duration: '1d',
    }).expect(409);
    expect(late.body.code).toBe(ErrorCode.ReportTargetChanged);
    expect((await userRow(c.khanh.id)).suspendedAt).toBeNull();

    await db
      .update(messages)
      .set({ deletedAt: START })
      .where(eq(messages.id, c.messageId));
    const gone = await act(c.caseNo, {
      action: 'dismiss',
      seen: twoReports,
    }).expect(409);
    expect(gone.body.code).toBe(ErrorCode.ReportTargetChanged);
    expect((await targetRow(c.id)).status).toBe('open');
    expect(await logsOf(c.id)).toEqual([]);
  });

  it('answers 40001 for an action the target does not allow, an account pending deletion or a long message', async () => {
    const c = await messageCase();
    const wrong = await act(c.caseNo, {
      action: 'reset_profile',
      seen: twoReports,
      reason: 'spam',
    }).expect(400);
    expect(wrong.body.errors.action[0].code).toBe('NOT_FOR_TARGET');

    const long = await act(c.caseNo, {
      action: 'suspend',
      seen: twoReports,
      reason: 'spam',
      duration: '1d',
      message: 'a'.repeat(201),
    }).expect(400);
    expect(long.body.errors.message).toBeDefined();

    await db
      .update(users)
      .set({ accountStatus: 'pending_deletion' })
      .where(eq(users.id, c.khanh.id));
    const pending = await act(c.caseNo, {
      action: 'suspend',
      seen: twoReports,
      reason: 'spam',
      duration: '1d',
    }).expect(400);
    expect(pending.body.errors.action[0].code).toBe('ACCOUNT_PENDING_DELETION');

    // 500 emoji are 500 characters, as the web counts them.
    await act(c.caseNo, {
      action: 'dismiss',
      seen: twoReports,
      note: '😀'.repeat(500),
    }).expect(200);
  });

  describe('Gỡ server (REQ-ADMIN-05)', () => {
    const serverCase = async () => {
      const w = await kit.world();
      const at = new Date(now.getTime() - 10 * MINUTE);
      const c = await kit.file({
        targetType: 'server',
        targetId: w.server.id,
        at,
        evidence: {
          kind: 'server',
          taken_at: at.toISOString(),
          server: {
            id: String(w.server.id),
            name: 'Ôn thi Giải tích 2',
            icon_url: null,
            member_count: 4,
          },
        },
        reports: [{ reporterId: w.ha.id, reason: 'scam' }],
      });
      return { ...w, ...c };
    };
    const seen = { report_count: 1, message_exists: null };

    it('AC1, AC3: every member loses it, the Owner is told twice, and its other cases close', async () => {
      const c = await serverCase();
      const ownerEmail = uniqueEmail('an');
      await db
        .update(users)
        .set({ email: ownerEmail })
        .where(eq(users.id, c.an.id));
      const say = (content: string) =>
        kit.message(c.server.channelId, c.khanh.id, content);
      const others = [];
      for (const content of ['Bán đề 50k', 'Inbox mình']) {
        const messageId = await say(content);
        others.push(
          await kit.file({
            targetId: messageId,
            serverId: c.server.id,
            channelId: c.server.channelId,
            subjectId: c.khanh.id,
            at: START,
            evidence: kit.messageEvidence(
              c.server.channelId,
              messageId,
              c.khanh,
              content,
              START,
            ),
            reports: [{ reporterId: c.mai.id, reason: 'scam' }],
          }),
        );
      }

      await act(c.caseNo, {
        action: 'remove_server',
        seen,
        reason: 'scam',
        message: 'Server lừa đảo.',
        confirm_name: 'Ôn thi Giải tích 2',
      }).expect(200);

      const [s] = await db
        .select()
        .from(servers)
        .where(eq(servers.id, c.server.id));
      expect(s!.deletedAt).not.toBeNull();
      expect(s!.removedAt).not.toBeNull();
      expect((await targetRow(c.id)).actions).toEqual([
        { type: 'remove_server' },
      ]);
      for (const o of others)
        expect(await targetRow(o.id)).toMatchObject({
          status: 'actioned',
          handledVia: 'admin',
          actions: [{ type: 'server_removed' }],
        });
      expect((await itemsOf(c.an.id, 'server_removed'))[0]!.data).toEqual({
        server_id: String(c.server.id),
        server_name: 'Ôn thi Giải tích 2',
        reason: 'scam',
        message: 'Server lừa đảo.',
      });
      const [log] = await logsOf(c.id);
      expect(log).toMatchObject({
        actionType: 'SERVER_REMOVE',
        details: expect.objectContaining({
          user_id: String(c.an.id),
          members_lost: 4,
          closed_reports: 2,
        }),
      });
      expect(mailer.serversRemoved).toContainEqual({
        email: ownerEmail,
        notice: {
          serverName: 'Ôn thi Giải tích 2',
          reason: 'scam',
          message: 'Server lừa đảo.',
        },
      });
      // Never restored, never in the Owner's list of deleted servers.
      const repo = app.get(ServersRepository);
      expect(await repo.restore(c.server.id, new Date(0))).toBe(false);
      expect(
        (await repo.deletedOwnedBy(c.an.id, new Date(0))).map((x) => x.id),
      ).not.toContain(c.server.id);
    });

    it('removes a server its Owner deleted already', async () => {
      const c = await serverCase();
      const deletedAt = new Date(START.getTime() - DAY);
      await db
        .update(servers)
        .set({ deletedAt })
        .where(eq(servers.id, c.server.id));

      await act(c.caseNo, {
        action: 'remove_server',
        seen,
        reason: 'scam',
        confirm_name: 'Ôn thi Giải tích 2',
      }).expect(200);

      const [s] = await db
        .select()
        .from(servers)
        .where(eq(servers.id, c.server.id));
      expect(s).toMatchObject({ deletedAt, removedAt: START });
    });

    it('answers 40910 when the server was renamed since, and removes nothing', async () => {
      const c = await serverCase();
      await db
        .update(servers)
        .set({ name: 'Ôn thi GT2' })
        .where(eq(servers.id, c.server.id));

      const res = await act(c.caseNo, {
        action: 'remove_server',
        seen,
        reason: 'scam',
        confirm_name: 'Ôn thi Giải tích 2',
      }).expect(409);

      expect(res.body.code).toBe(ErrorCode.AdminSubjectChanged);
      expect(res.body.errors.confirm_name[0].message).toBe('Ôn thi GT2');
      const [s] = await db
        .select()
        .from(servers)
        .where(eq(servers.id, c.server.id));
      expect(s!.removedAt).toBeNull();
    });
  });
});

import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import {
  AdminServerRoutes,
  ErrorCode,
  type AdminServerActionResult,
  type AdminServerDetail,
  type AdminServerListResponse,
} from '@nezfocus/shared';
import { and, eq } from 'drizzle-orm';
import request from 'supertest';
import { Clock } from '../src/common/clock.js';
import { DB, type Db } from '../src/db/db.module.js';
import { SnowflakeGenerator } from '../src/common/snowflake.js';
import { platformAuditLogs } from '../src/modules/admin/admin.schema.js';
import { notifications } from '../src/modules/notifications/notifications.schema.js';
import { reportTargets } from '../src/modules/safety/reports.schema.js';
import {
  channels,
  serverMembers,
  servers,
} from '../src/modules/servers/servers.schema.js';
import {
  DAY,
  MINUTE,
  reportWorld,
  signInAdmin,
  type ReportWorld,
} from './admin-world.js';
import { createTestApp } from './helpers.js';

const START = new Date('2026-10-19T15:00:00.000Z'); // 22:00 in Hà Nội (spec W2)

// REQ-ADMIN-05 (P4-A4.7 #181) through HTTP and Postgres; needs `pnpm dev:infra`. Each test makes
// its own servers (shared database) and searches by a word only they carry.
describe('Admin servers (e2e)', () => {
  let app: INestApplication;
  let db: Db;
  let kit: ReportWorld;
  let cookie: string;
  let now = START;

  beforeAll(async () => {
    ({ app } = await createTestApp((b) =>
      b.overrideProvider(Clock).useValue({ now: () => now }),
    ));
    db = app.get(DB);
    kit = reportWorld(app, () => now);
    ({ cookie } = await signInAdmin(app));
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    now = START;
  });

  const get = (path: string) =>
    request(app.getHttpServer()).get(`/api/v1${path}`).set('Cookie', cookie);
  const remove = (id: bigint, body: object) =>
    request(app.getHttpServer())
      .post(`/api/v1${AdminServerRoutes.remove.replace(':id', String(id))}`)
      .set('Cookie', cookie)
      .send(body);
  const list = async (query: string) =>
    (await get(`${AdminServerRoutes.list}?${query}`).expect(200))
      .body as AdminServerListResponse;
  const detail = async (id: bigint) =>
    (await get(AdminServerRoutes.one.replace(':id', String(id))).expect(200))
      .body as AdminServerDetail;
  const setServer = (
    id: bigint,
    values: Partial<typeof servers.$inferInsert>,
  ) => db.update(servers).set(values).where(eq(servers.id, id));
  const word = () =>
    randomUUID()
      .replace(/[^a-f]/g, '')
      .slice(0, 6)
      .padEnd(6, 'b');

  // "Ôn thi {Word}" with `extra` members on top of its Owner, made `minutesAgo` before now.
  const named = async (w: string, extra = 0, minutesAgo = 0) => {
    const owner = await kit.person('Chủ');
    const members = await Promise.all(
      Array.from({ length: extra }, () => kit.person('Bạn')),
    );
    const name = `Ôn thi ${w[0]!.toUpperCase()}${w.slice(1)}`;
    const s = await kit.serverWith(
      name,
      owner.id,
      members.map((m) => m.id),
    );
    await setServer(s.id, {
      createdAt: new Date(now.getTime() - minutesAgo * MINUTE),
    });
    return { ...s, name, owner, members };
  };

  // An open case about the server itself, one about a message in it, one about a profile there.
  const fileAll = async (s: Awaited<ReturnType<typeof named>>) => {
    const at = new Date(now.getTime() - 10 * MINUTE);
    const author = s.members[0] ?? s.owner;
    const messageId = await kit.message(s.channelId, author.id, 'Bán đề 50k');
    const reporter = await kit.person('Hà');
    const aboutServer = await kit.file({
      targetType: 'server',
      targetId: s.id,
      at,
      evidence: {
        kind: 'server',
        taken_at: at.toISOString(),
        server: {
          id: String(s.id),
          name: s.name,
          icon_url: null,
          member_count: 1,
        },
      },
      reports: [{ reporterId: reporter.id, reason: 'scam' }],
    });
    const aboutMessage = await kit.file({
      targetId: messageId,
      serverId: s.id,
      channelId: s.channelId,
      subjectId: author.id,
      at,
      evidence: kit.messageEvidence(
        s.channelId,
        messageId,
        author,
        'Bán đề 50k',
        at,
      ),
      reports: [{ reporterId: reporter.id, reason: 'cheating' }],
    });
    const aboutProfile = await kit.file({
      targetType: 'user',
      targetId: author.id,
      serverId: s.id,
      subjectId: author.id,
      at,
      evidence: {
        kind: 'profile',
        taken_at: at.toISOString(),
        user: {
          id: String(author.id),
          username: author.username,
          display_name: 'Bạn',
          avatar: null,
          bio: null,
        },
      } as never,
      reports: [{ reporterId: reporter.id, reason: 'spam' }],
    });
    return { aboutServer, aboutMessage, aboutProfile };
  };

  describe('S-ADM-SRV-01', () => {
    it('finds by name without accents or case; deleted and removed servers are not listed', async () => {
      const w = word();
      const live = await named(w);
      const deleted = await named(w, 0, 1);
      const removed = await named(w, 0, 2);
      await setServer(deleted.id, { deletedAt: START });
      await setServer(removed.id, { deletedAt: START, removedAt: START });

      const page = await list(`q=${encodeURIComponent(`ON THI ${w}`)}`);

      expect(page.total).toBe(1);
      expect(page.items[0]).toEqual({
        id: String(live.id),
        name: live.name,
        icon_url: null,
        owner: { id: String(live.owner.id), username: live.owner.username },
        created_at: START.toISOString(),
        member_count: 1,
        open_reports: 0,
      });
      expect((await list(`q=${encodeURIComponent(`ôn thi ${w}`)}`)).total).toBe(
        1,
      );
    });

    it('counts open cases as the queue does (server and messages, not profiles); sorts with newest on ties', async () => {
      const w = word();
      const busy = await named(w, 2, 3);
      const crowded = await named(w, 4, 2);
      const quiet = await named(w, 0, 1);
      await fileAll(busy);

      const byReports = await list(`q=${w}&sort=open_reports`);
      expect(byReports.items.map((s) => [s.id, s.open_reports])).toEqual([
        [String(busy.id), 2],
        [String(quiet.id), 0],
        [String(crowded.id), 0],
      ]);
      const byMembers = await list(`q=${w}&sort=member_count&dir=asc`);
      expect(byMembers.items.map((s) => s.member_count)).toEqual([1, 3, 5]);
      const newest = await list(`q=${w}`);
      expect(newest.items.map((s) => s.id)).toEqual(
        [quiet, crowded, busy].map((s) => String(s.id)),
      );
    });

    it('refuses another sort with 40001', async () => {
      const res = await get(`${AdminServerRoutes.list}?sort=name`).expect(400);
      expect(res.body.code).toBe(ErrorCode.ValidationError);
    });
  });

  describe('S-ADM-SRV-02', () => {
    it('shows the server without members or channel content; the cases about it, not profiles', async () => {
      const s = await named(word(), 2);
      await setServer(s.id, { template: 'study_server' });
      const ids = app.get(SnowflakeGenerator);
      await db.insert(channels).values([
        { id: ids.next(), serverId: s.id, type: 0, name: 'Học tập' },
        { id: ids.next(), serverId: s.id, type: 2, name: 'Phòng học' },
        {
          id: ids.next(),
          serverId: s.id,
          type: 1,
          name: 'cu',
          deletedAt: START,
        },
      ]);
      const c = await fileAll(s);

      const d = await detail(s.id);

      expect(d).toMatchObject({
        id: String(s.id),
        name: s.name,
        study: true,
        owner: {
          id: String(s.owner.id),
          username: s.owner.username,
          suspension: null,
        },
        member_count: 3,
        channel_count: 2,
        state: { kind: 'active' },
        open_total: 2,
        handled_total: 0,
        history: [],
      });
      expect(d.open_reports.map((r) => r.case_no).sort()).toEqual(
        [c.aboutServer.caseNo, c.aboutMessage.caseNo].sort(),
      );
      expect(Object.keys(d)).not.toEqual(
        expect.arrayContaining(['members', 'description', 'channels']),
      );
      expect(JSON.stringify(d)).not.toContain('Bán đề 50k');
    });

    it('owner-deleted: "Chờ xóa tới" 30 days after; purged without a removal is 40401', async () => {
      const s = await named(word());
      const deletedAt = new Date(START.getTime() - DAY);
      await setServer(s.id, { deletedAt });
      expect((await detail(s.id)).state).toEqual({
        kind: 'owner_deleted',
        restore_until: new Date(deletedAt.getTime() + 30 * DAY).toISOString(),
      });

      // The admin session would end if the clock jumped; the deletion goes back instead.
      await setServer(s.id, {
        deletedAt: new Date(START.getTime() - 31 * DAY),
      });
      const res = await get(
        AdminServerRoutes.one.replace(':id', String(s.id)),
      ).expect(404);
      expect(res.body.code).toBe(ErrorCode.NotFound);
      await get(AdminServerRoutes.one.replace(':id', '123')).expect(404);
    });
  });

  describe('Gỡ server', () => {
    it('AC1, AC3: members lose it, the Owner is told, open cases close, one log row', async () => {
      const s = await named(word(), 5);
      const c = await fileAll(s);

      const res = await remove(s.id, {
        reason: 'spam',
        message: 'Server bán đề thi.',
        note: 'Xem #12',
        confirm_name: s.name,
      }).expect(200);

      const result = res.body as AdminServerActionResult;
      const [row] = await db.select().from(servers).where(eq(servers.id, s.id));
      expect(row).toMatchObject({ deletedAt: START, removedAt: START });
      const told = await db
        .select()
        .from(notifications)
        .where(
          and(
            eq(notifications.userId, s.owner.id),
            eq(notifications.type, 'server_removed'),
          ),
        );
      expect(told[0]!.data).toEqual({
        server_id: String(s.id),
        server_name: s.name,
        reason: 'spam',
        message: 'Server bán đề thi.',
      });
      for (const t of [c.aboutServer, c.aboutMessage]) {
        const [target] = await db
          .select()
          .from(reportTargets)
          .where(eq(reportTargets.id, t.id));
        expect(target).toMatchObject({
          status: 'actioned',
          handledVia: 'admin',
          actions: [{ type: 'server_removed' }],
        });
      }
      const [profile] = await db
        .select()
        .from(reportTargets)
        .where(eq(reportTargets.id, c.aboutProfile.id));
      expect(profile!.status).toBe('open');

      const logs = await db
        .select()
        .from(platformAuditLogs)
        .where(eq(platformAuditLogs.targetId, s.id));
      expect(logs).toHaveLength(1);
      expect(logs[0]).toMatchObject({
        id: BigInt(result.log_id),
        actionType: 'SERVER_REMOVE',
        reportTargetId: null,
        note: 'Xem #12',
        details: expect.objectContaining({
          user_id: String(s.owner.id),
          members_lost: 6,
          closed_reports: 2,
        }),
      });
      expect(result.server).toMatchObject({
        state: { kind: 'removed', at: START.toISOString(), reason: 'spam' },
        open_total: 0,
        handled_total: 2,
        member_count: 6,
      });
      expect(result.server.history).toEqual([
        expect.objectContaining({
          id: result.log_id,
          action: 'SERVER_REMOVE',
          case_no: null,
          reason: 'spam',
          message: 'Server bán đề thi.',
          note: 'Xem #12',
        }),
      ]);
      expect((await list(`q=${encodeURIComponent(s.name)}`)).total).toBe(0);
    });

    it('a server its Owner deleted can be removed; then it stays readable after the purge', async () => {
      const s = await named(word(), 1);
      await setServer(s.id, { deletedAt: new Date(START.getTime() - DAY) });
      await remove(s.id, { reason: 'scam', confirm_name: s.name }).expect(200);

      // The purge keeps the row but not its members (CR-29 A14).
      await db.delete(serverMembers).where(eq(serverMembers.serverId, s.id));
      await setServer(s.id, {
        deletedAt: new Date(START.getTime() - 41 * DAY),
        removedAt: new Date(START.getTime() - 40 * DAY),
      });
      const d = await detail(s.id);
      expect(d.state).toMatchObject({ kind: 'removed', reason: 'scam' });
      expect(d.member_count).toBe(2);
    });

    it('answers 40910 with the new name when renamed since; nothing removed', async () => {
      const s = await named(word());
      await setServer(s.id, { name: 'Kèo thơm' });

      const res = await remove(s.id, {
        reason: 'scam',
        confirm_name: s.name,
      }).expect(409);

      expect(res.body.code).toBe(ErrorCode.AdminSubjectChanged);
      expect(res.body.errors.confirm_name[0].message).toBe('Kèo thơm');
      const [row] = await db.select().from(servers).where(eq(servers.id, s.id));
      expect(row!.removedAt).toBeNull();
    });

    it('answers 40901 when removed already, and writes no second row; 40401 when unknown', async () => {
      const s = await named(word());
      await remove(s.id, { reason: 'scam', confirm_name: s.name }).expect(200);

      const res = await remove(s.id, {
        reason: 'spam',
        confirm_name: s.name,
      }).expect(409);

      expect(res.body.code).toBe(ErrorCode.Conflict);
      const logs = await db
        .select()
        .from(platformAuditLogs)
        .where(eq(platformAuditLogs.targetId, s.id));
      expect(logs).toHaveLength(1);
      await remove(123n, { reason: 'scam', confirm_name: 'x' }).expect(404);
    });
  });
});

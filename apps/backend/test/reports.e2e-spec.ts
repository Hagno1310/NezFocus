import type { INestApplication } from '@nestjs/common';
import {
  BanRoutes,
  ChannelRoutes,
  ErrorCode,
  MemberRoutes,
  MessageRoutes,
  Permission as P,
  ReportRoutes,
  RoleRoutes,
  ServerRoutes,
  toPermissionBitmap,
  type ChannelResponse,
  type CreateReportRequest,
  type ReportActionRequest,
  type ReportListResponse,
  type ReportTargetDetail,
  type ReportTargetType,
  type RoleResponse,
  type ServerResponse,
} from '@nezfocus/shared';
import { and, count, eq, inArray } from 'drizzle-orm';
import { SnowflakeGenerator } from '../src/common/snowflake.js';
import { DB, type Db } from '../src/db/db.module.js';
import { attachments } from '../src/modules/attachments/attachments.schema.js';
import { AttachmentsService } from '../src/modules/attachments/attachments.service.js';
import { messages } from '../src/modules/messaging/messages.schema.js';
import { NotificationService } from '../src/modules/notifications/notification-service.js';
import { notifications } from '../src/modules/notifications/notifications.schema.js';
import { PermissionCache } from '../src/modules/permissions/permission-cache.js';
import { auditLogs } from '../src/modules/safety/audit-log.schema.js';
import {
  reportTargets,
  reports,
} from '../src/modules/safety/reports.schema.js';
import {
  channelPermissionOverwrites,
  OverwriteTargetCode,
  serverMemberRoles,
  serverMembers,
} from '../src/modules/servers/servers.schema.js';
import { ReportsService } from '../src/modules/safety/reports.service.js';
import type { MemoryObjectStorage } from '../src/modules/storage/object-storage.js';
import { KeyValueStore } from '../src/redis/key-value-store.js';
import { users } from '../src/modules/users/users.schema.js';
import { VoiceService } from '../src/modules/voice/voice.service.js';
import {
  CapturingMailer,
  completion,
  createTestApp,
  http,
  signInWithCode,
  uniqueEmail,
  uniqueUsername,
} from './helpers.js';

const DAY_MS = 24 * 60 * 60_000;

// REQ-SAFE-01 (P3-A5.1 #134), CR-28 #43–#45, through REST and Postgres. Needs `pnpm dev:infra`.
// Seven sign-ins per test (Argon2): more than the default 5 s on a busy machine.
describe('Reports (e2e)', { timeout: 30_000 }, () => {
  let app: INestApplication;
  let mailer: CapturingMailer;
  let storage: MemoryObjectStorage;
  let db: Db;
  let ids: SnowflakeGenerator;

  beforeAll(async () => {
    ({ app, mailer, storage } = await createTestApp((b) =>
      b.overrideProvider(VoiceService).useValue({
        disconnect: async () => true,
        seatOf: async () => null,
        occupants: async () => [],
        roomDeleted: async () => {},
      }),
    ));
    db = app.get(DB);
    ids = app.get(SnowflakeGenerator);
  });

  afterAll(async () => {
    await app.close();
  });

  const signedIn = async (displayName: string) => {
    const username = uniqueUsername();
    const session = await signInWithCode(app, mailer, uniqueEmail());
    await http(app)
      .post('/auth/complete-account')
      .auth(session.access_token, { type: 'bearer' })
      .send({ ...completion(username), display_name: displayName })
      .expect(200);
    const auth = { type: 'bearer' as const };
    const api = http(app);
    const token = session.access_token;
    return {
      userId: BigInt(session.user.id),
      id: session.user.id,
      get: (path: string) => api.get(path).auth(token, auth),
      post: (path: string) => api.post(path).auth(token, auth),
      patch: (path: string) => api.patch(path).auth(token, auth),
      put: (path: string) => api.put(path).auth(token, auth),
      delete: (path: string) => api.delete(path).auth(token, auth),
    };
  };
  type Me = Awaited<ReturnType<typeof signedIn>>;

  // Spec 08 world: An owns "Ôn thi Giải tích 2". Bình (Trưởng nhóm: MANAGE_MESSAGES,
  // MODERATE_MEMBERS) < Tuấn (Quản trị: + KICK, BAN) < Lan (Lớp trưởng: no permission, top role).
  // Khánh, Quân, Mai: @everyone. #ban-quan-tri: Quản trị and Ban cán sự (Khánh, Mai) only.
  const sampleServer = async () => {
    const [an, binh, tuan, lan, khanh, quan, mai] = await Promise.all([
      signedIn('An'),
      signedIn('Bình'),
      signedIn('Tuấn'),
      signedIn('Lan'),
      signedIn('Khánh'),
      signedIn('Quân'),
      signedIn('Mai'),
    ]);
    const server = (
      await an
        .post(ServerRoutes.create)
        .send({ name: 'Ôn thi Giải tích 2', template: 'general' })
        .expect(201)
    ).body as ServerResponse;
    const serverId = BigInt(server.id);
    const role = async (name: string, permissions: bigint) => {
      const made = (
        await an
          .post(RoleRoutes.list.replace(':id', server.id))
          .send({ name })
          .expect(201)
      ).body as RoleResponse;
      await an
        .patch(
          RoleRoutes.byId.replace(':id', server.id).replace(':roleId', made.id),
        )
        .send({ permissions: toPermissionBitmap(permissions) })
        .expect(200);
      return made;
    };
    const banCanSu = await role('Ban cán sự', 0n);
    const truongNhom = await role(
      'Trưởng nhóm',
      P.MANAGE_MESSAGES | P.MODERATE_MEMBERS,
    );
    const quanTri = await role(
      'Quản trị',
      P.MANAGE_MESSAGES | P.MODERATE_MEMBERS | P.KICK_MEMBERS | P.BAN_MEMBERS,
    );
    const lopTruong = await role('Lớp trưởng', 0n);
    for (const who of [binh, tuan, lan, khanh, quan, mai])
      await db.insert(serverMembers).values({ serverId, userId: who.userId });
    const give = (who: Me, r: RoleResponse) =>
      db
        .insert(serverMemberRoles)
        .values({ serverId, userId: who.userId, roleId: BigInt(r.id) });
    await give(binh, truongNhom);
    await give(tuan, quanTri);
    await give(lan, lopTruong);
    await give(khanh, banCanSu);
    await give(mai, banCanSu);
    const hoiDap = server.channels.find((c) => c.type === 'text')!;
    const banQuanTri = (
      await an
        .post(ChannelRoutes.list.replace(':id', server.id))
        .send({
          type: 'text',
          name: 'ban-quan-tri',
          viewer_role_ids: [quanTri.id, banCanSu.id],
        })
        .expect(201)
    ).body as ChannelResponse;
    return {
      ...{ an, binh, tuan, lan, khanh, quan, mai },
      server,
      serverId,
      hoiDap,
      banQuanTri,
    };
  };
  type World = Awaited<ReturnType<typeof sampleServer>>;

  // Straight into the table: a dozen sends would hit REQ-MSG-08's limit.
  const post = async (who: Me, channelId: string, content: string) => {
    const id = ids.next();
    await db.insert(messages).values({
      id,
      channelId: BigInt(channelId),
      authorId: who.userId,
      content,
    });
    return id.toString();
  };
  const reportMessage = (
    who: Me,
    channelId: string,
    messageId: string,
    reason: CreateReportRequest['reason'] = 'cheating',
    description?: string,
  ) =>
    who.post(ReportRoutes.create).send({
      target_type: 'message',
      channel_id: channelId,
      message_id: messageId,
      reason,
      description,
    });
  const list = (who: Me, w: World, query = ''): Promise<ReportListResponse> =>
    who
      .get(`${ReportRoutes.list.replace(':id', w.server.id)}${query}`)
      .expect(200)
      .then((r) => r.body as ReportListResponse);
  const one = (who: Me, w: World, targetId: string) =>
    who.get(
      ReportRoutes.one
        .replace(':id', w.server.id)
        .replace(':targetId', targetId),
    );
  const act = (
    who: Me,
    w: World,
    targetId: string,
    body: ReportActionRequest,
  ) =>
    who
      .post(
        ReportRoutes.actions
          .replace(':id', w.server.id)
          .replace(':targetId', targetId),
      )
      .send(body);
  const deleteMessage = (who: Me, channelId: string, messageId: string) =>
    who.delete(
      MessageRoutes.message
        .replace(':id', channelId)
        .replace(':messageId', messageId),
    );
  const targetOf = async (targetType: ReportTargetType, targetId: string) => {
    const rows = await db
      .select()
      .from(reportTargets)
      .where(
        and(
          eq(reportTargets.targetType, targetType),
          eq(reportTargets.targetId, BigInt(targetId)),
        ),
      );
    return rows;
  };
  const itemsOf = (who: Me, type: 'report_reviewed' | 'reports_pending') =>
    db
      .select()
      .from(notifications)
      .where(
        and(eq(notifications.userId, who.userId), eq(notifications.type, type)),
      );
  const code = (res: { body: { code?: number } }) => res.body.code;

  // A message of Khánh in #hoi-dap with six messages before it and six after it.
  const busyChannel = async (w: World) => {
    const before: string[] = [];
    for (let i = 1; i <= 6; i++)
      before.push(await post(w.mai, w.hoiDap.id, `trước ${i}`));
    const reported = await post(
      w.khanh,
      w.hoiDap.id,
      'Bán đề thi giữa kỳ có đáp án 50k',
    );
    const after: string[] = [];
    for (let i = 1; i <= 6; i++)
      after.push(await post(w.lan, w.hoiDap.id, `sau ${i}`));
    return { before, reported, after };
  };

  describe('sending (POST /reports)', () => {
    it('AC1: the report is in the queue with 5 before, the message and 5 after, and keeps them after the author deletes', async () => {
      const w = await sampleServer();
      const m = await busyChannel(w);
      await reportMessage(w.quan, w.hoiDap.id, m.reported).expect(204);

      const [target] = await targetOf('message', m.reported);
      expect(target).toMatchObject({
        serverId: w.serverId,
        channelId: BigInt(w.hoiDap.id),
        subjectId: w.khanh.userId,
        adminOnly: false,
        status: 'open',
      });
      expect(target!.caseNo).toEqual(expect.any(Number));

      await deleteMessage(w.khanh, w.hoiDap.id, m.reported).expect(204);
      const detail = (await one(w.an, w, target!.id.toString()).expect(200))
        .body as ReportTargetDetail;
      expect(detail.status).toBe('open'); // AC8: the author deleting does not close it
      expect(detail.message_exists).toBe(false);
      expect(detail.available_actions).not.toContain('delete_message');
      expect(detail.evidence.kind).toBe('message');
      const shown =
        detail.evidence.kind === 'message' ? detail.evidence.messages : [];
      expect(shown.map((x) => x.id)).toEqual([
        ...m.before.slice(1),
        m.reported,
        ...m.after.slice(0, 5),
      ]);
      expect(shown.filter((x) => x.reported)).toEqual([
        expect.objectContaining({
          content: 'Bán đề thi giữa kỳ có đáp án 50k',
          author: expect.objectContaining({
            id: w.khanh.id,
            display_name: 'Khánh',
          }),
        }),
      ]);
      expect(detail).toMatchObject({
        target_type: 'message',
        subject: { id: w.khanh.id, display_name: 'Khánh' },
        channel: { id: w.hoiDap.id, name: w.hoiDap.name },
        message_id: m.reported,
        excerpt: 'Bán đề thi giữa kỳ có đáp án 50k',
        report_count: 1,
        reasons: ['cheating'],
        reports: [{ reason: 'cheating', description: null }],
        subject_member: { in_server: true, timeout_until: null },
        result: null,
      });
    });

    it('AC3 (âm): a message in a channel the reporter cannot view, or one that is gone → 40401', async () => {
      const w = await sampleServer();
      const secret = await post(w.khanh, w.banQuanTri.id, 'Đề thi thật');
      expect(code(await reportMessage(w.quan, w.banQuanTri.id, secret))).toBe(
        ErrorCode.NotFound,
      );
      const gone = await post(w.khanh, w.hoiDap.id, 'đã xóa');
      await deleteMessage(w.khanh, w.hoiDap.id, gone).expect(204);
      expect(code(await reportMessage(w.quan, w.hoiDap.id, gone))).toBe(
        ErrorCode.NotFound,
      );
      expect(await targetOf('message', secret)).toEqual([]);
    });

    it('AC2 (âm): the 21st report of the local day → 40029 with Retry-After; yesterday’s do not count', async () => {
      const w = await sampleServer();
      // Twenty earlier reports of Quân today, straight into the tables.
      const now = new Date();
      for (let i = 0; i < 20; i++) {
        const targetId = ids.next();
        await db.insert(reportTargets).values({
          id: targetId,
          targetType: 'user',
          targetId: ids.next(),
          subjectId: null,
          firstReportedAt: now,
        });
        await db.insert(reports).values({
          id: ids.next(),
          reportTargetId: targetId,
          reporterId: w.quan.userId,
          targetType: 'user',
          targetId: ids.next(),
          reason: 'spam',
          evidence: {
            kind: 'server',
            taken_at: now.toISOString(),
            server: { id: '1', name: 'x', icon_url: null, member_count: 1 },
          },
          createdAt: now,
        });
      }
      const m = await post(w.khanh, w.hoiDap.id, 'Spam');
      const refused = await reportMessage(w.quan, w.hoiDap.id, m, 'spam');
      expect(refused.status).toBe(429);
      expect(code(refused)).toBe(ErrorCode.RateLimited);
      const retry = Number(refused.headers['retry-after']);
      expect(retry).toBeGreaterThan(0);
      expect(retry).toBeLessThanOrEqual(DAY_MS / 1000);
      expect(await targetOf('message', m)).toEqual([]);

      // Those twenty move to yesterday (local): the day is fresh again.
      await db
        .update(reports)
        .set({ createdAt: new Date(now.getTime() - DAY_MS - 60_000) })
        .where(eq(reports.reporterId, w.quan.userId));
      await reportMessage(w.quan, w.hoiDap.id, m, 'spam').expect(204);
    });

    it('AC2 (âm): reports sent at the same time never pass the 20 of the day', async () => {
      const w = await sampleServer();
      const now = new Date();
      for (let i = 0; i < 18; i++) {
        const targetId = ids.next();
        await db.insert(reportTargets).values({
          id: targetId,
          targetType: 'user',
          targetId: ids.next(),
          subjectId: null,
          firstReportedAt: now,
        });
        await db.insert(reports).values({
          id: ids.next(),
          reportTargetId: targetId,
          reporterId: w.quan.userId,
          targetType: 'user',
          targetId: ids.next(),
          reason: 'spam',
          evidence: {
            kind: 'server',
            taken_at: now.toISOString(),
            server: { id: '1', name: 'x', icon_url: null, member_count: 1 },
          },
          createdAt: now,
        });
      }
      const sent: string[] = [];
      for (let i = 0; i < 6; i++)
        sent.push(await post(w.khanh, w.hoiDap.id, `spam ${i}`));
      const answers = await Promise.all(
        sent.map((m) => reportMessage(w.quan, w.hoiDap.id, m, 'spam')),
      );
      expect(answers.map((r) => r.status).sort()).toEqual([
        204, 204, 429, 429, 429, 429,
      ]);
      const [{ n }] = await db
        .select({ n: count() })
        .from(reports)
        .where(eq(reports.reporterId, w.quan.userId));
      expect(n).toBe(20);
    });

    it('AC10: re-reporting a pending target makes no report, is not counted, answers like success, keeps the first reason', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      await reportMessage(w.quan, w.hoiDap.id, m, 'cheating').expect(204);
      await reportMessage(w.quan, w.hoiDap.id, m, 'scam', 'Lừa').expect(204);
      const rows = await db
        .select()
        .from(reports)
        .where(eq(reports.reporterId, w.quan.userId));
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ reason: 'cheating', description: null });
    });

    it('AC10: a handled target can be reported again: a new case, counted', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      const [first] = await targetOf('message', m);
      await act(w.binh, w, first!.id.toString(), { action: 'dismiss' }).expect(
        200,
      );
      await reportMessage(w.quan, w.hoiDap.id, m, 'scam').expect(204);
      const all = await targetOf('message', m);
      expect(all.map((t) => t.status).sort()).toEqual(['dismissed', 'open']);
      expect(new Set(all.map((t) => t.caseNo)).size).toBe(2);
    });

    it('AC11: a timed-out member still reports a message', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      await db
        .update(serverMembers)
        .set({ timeoutUntil: new Date(Date.now() + 60 * 60_000) })
        .where(
          and(
            eq(serverMembers.serverId, w.serverId),
            eq(serverMembers.userId, w.quan.userId),
          ),
        );
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      expect(await targetOf('message', m)).toHaveLength(1);
    });

    it('40001: a reason of another target kind, "Khác" without a description, more than 500 characters', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      const wrong = await reportMessage(
        w.quan,
        w.hoiDap.id,
        m,
        'impersonation' as never,
      );
      expect(code(wrong)).toBe(ErrorCode.ValidationError);
      const other = await reportMessage(w.quan, w.hoiDap.id, m, 'other');
      expect(other.body).toMatchObject({
        code: ErrorCode.ValidationError,
        errors: { description: [{ code: 'required' }] },
      });
      const long = await reportMessage(
        w.quan,
        w.hoiDap.id,
        m,
        'spam',
        'a'.repeat(501),
      );
      expect(code(long)).toBe(ErrorCode.ValidationError);
      expect(await targetOf('message', m)).toEqual([]);
    });

    it('CR-28 #44b: own message, a system message, oneself, a server one owns → 40001; a server one is not in → 40401', async () => {
      const w = await sampleServer();
      const own = await post(w.quan, w.hoiDap.id, 'của tôi');
      expect(code(await reportMessage(w.quan, w.hoiDap.id, own))).toBe(
        ErrorCode.ValidationError,
      );
      const m = await post(w.khanh, w.hoiDap.id, 'ghim đi');
      await w.binh
        .put(
          MessageRoutes.pin
            .replace(':id', w.hoiDap.id)
            .replace(':messageId', m),
        )
        .expect(204);
      const [system] = await db
        .select()
        .from(messages)
        .where(
          and(
            eq(messages.channelId, BigInt(w.hoiDap.id)),
            eq(messages.authorId, w.binh.userId),
          ),
        );
      expect(
        code(await reportMessage(w.quan, w.hoiDap.id, system!.id.toString())),
      ).toBe(ErrorCode.ValidationError);
      const self = await w.quan
        .post(ReportRoutes.create)
        .send({ target_type: 'user', user_id: w.quan.id, reason: 'spam' });
      expect(code(self)).toBe(ErrorCode.ValidationError);
      const owned = await w.an.post(ReportRoutes.create).send({
        target_type: 'server',
        server_id: w.server.id,
        reason: 'scam',
      });
      expect(code(owned)).toBe(ErrorCode.ValidationError);
      const outsider = await signedIn('Người ngoài');
      const notIn = await outsider.post(ReportRoutes.create).send({
        target_type: 'server',
        server_id: w.server.id,
        reason: 'scam',
      });
      expect(code(notIn)).toBe(ErrorCode.NotFound);
    });

    it('a server report goes to the admin queue only, with name, icon and member count', async () => {
      const w = await sampleServer();
      await w.quan
        .post(ReportRoutes.create)
        .send({ target_type: 'server', server_id: w.server.id, reason: 'scam' })
        .expect(204);
      const [target] = await targetOf('server', w.server.id);
      expect(target).toMatchObject({ serverId: null, subjectId: null });
      const [report] = await db
        .select()
        .from(reports)
        .where(eq(reports.reportTargetId, target!.id));
      expect(report!.evidence).toMatchObject({
        kind: 'server',
        server: {
          id: w.server.id,
          name: 'Ôn thi Giải tích 2',
          member_count: 7,
        },
      });
    });

    it('a profile: from a server → its moderators; without one → admin only; about a moderator → admin only', async () => {
      const w = await sampleServer();
      await db
        .update(users)
        .set({ bio: 'Nhận làm hộ bài tập lớn' })
        .where(eq(users.id, w.khanh.userId));
      await w.quan
        .post(ReportRoutes.create)
        .send({
          target_type: 'user',
          user_id: w.khanh.id,
          server_id: w.server.id,
          reason: 'offensive_profile',
        })
        .expect(204);
      const [inServer] = await targetOf('user', w.khanh.id);
      expect(inServer).toMatchObject({
        serverId: w.serverId,
        adminOnly: false,
      });
      const seen = await list(w.binh, w);
      expect(seen.targets).toEqual([
        expect.objectContaining({
          target_type: 'user',
          subject: expect.objectContaining({ id: w.khanh.id }),
          excerpt: 'Nhận làm hộ bài tập lớn',
          reasons: ['offensive_profile'],
        }),
      ]);
      const detail = (await one(w.binh, w, inServer!.id.toString()).expect(200))
        .body as ReportTargetDetail;
      expect(detail.evidence).toMatchObject({
        kind: 'user',
        user: {
          id: w.khanh.id,
          display_name: 'Khánh',
          bio: 'Nhận làm hộ bài tập lớn',
        },
      });
      expect(detail.profile_changed).toBe(false);
      await db
        .update(users)
        .set({ profileUpdatedAt: new Date(Date.now() + 1000) })
        .where(eq(users.id, w.khanh.userId));
      expect(
        (
          (await one(w.binh, w, inServer!.id.toString()))
            .body as ReportTargetDetail
        ).profile_changed,
      ).toBe(true);

      await w.mai
        .post(ReportRoutes.create)
        .send({
          target_type: 'user',
          user_id: w.lan.id,
          reason: 'impersonation',
        })
        .expect(204);
      const [outside] = await targetOf('user', w.lan.id);
      expect(outside).toMatchObject({ serverId: null });

      await w.mai
        .post(ReportRoutes.create)
        .send({
          target_type: 'user',
          user_id: w.tuan.id,
          server_id: w.server.id,
          reason: 'spam',
        })
        .expect(204);
      const [moderator] = await targetOf('user', w.tuan.id);
      expect(moderator).toMatchObject({
        serverId: w.serverId,
        adminOnly: true,
      });
    });
  });

  describe('a profile in a server', () => {
    it('40401 when the person is not a member of that server; nothing is written', async () => {
      const w = await sampleServer();
      const outsider = await signedIn('Người ngoài');
      const refused = await w.quan.post(ReportRoutes.create).send({
        target_type: 'user',
        user_id: outsider.id,
        server_id: w.server.id,
        reason: 'spam',
      });
      expect(code(refused)).toBe(ErrorCode.NotFound);
      expect(await targetOf('user', outsider.id)).toEqual([]);
    });

    it('CR-28 #44c: once reported, it stays in the tab after the person leaves', async () => {
      const w = await sampleServer();
      await w.quan
        .post(ReportRoutes.create)
        .send({
          target_type: 'user',
          user_id: w.khanh.id,
          server_id: w.server.id,
          reason: 'spam',
        })
        .expect(204);
      await db
        .delete(serverMembers)
        .where(
          and(
            eq(serverMembers.serverId, w.serverId),
            eq(serverMembers.userId, w.khanh.userId),
          ),
        );
      expect((await list(w.binh, w)).open_count).toBe(1);
    });
  });

  describe('who sees what (GET /servers/{id}/reports)', () => {
    it('8.5.2: a report on a voice channel’s chat (#160) is seen like one in a text channel', async () => {
      const w = await sampleServer();
      const voice = w.server.channels.find((c) => c.type === 'voice')!;
      const targetId = ids.next();
      const messageId = ids.next();
      await db.insert(reportTargets).values({
        id: targetId,
        serverId: w.serverId,
        targetType: 'message',
        targetId: messageId,
        channelId: BigInt(voice.id),
        subjectId: w.khanh.userId,
      });
      await db.insert(reports).values({
        id: ids.next(),
        reportTargetId: targetId,
        reporterId: w.quan.userId,
        targetType: 'message',
        targetId: messageId,
        serverId: w.serverId,
        reason: 'spam',
        evidence: {
          kind: 'message',
          taken_at: new Date().toISOString(),
          channel: { id: voice.id, name: voice.name },
          message_id: messageId.toString(),
          messages: [],
        },
      });
      const seen = await list(w.binh, w);
      expect(seen.open_count).toBe(1);
      expect(seen.targets.map((t) => t.id)).toEqual([targetId.toString()]);
    });

    it('AC4: a moderator by role stays one where a channel overwrite takes MANAGE_MESSAGES away', async () => {
      const w = await sampleServer();
      const [truongNhom] = (
        await w.an.get(RoleRoutes.list.replace(':id', w.server.id)).expect(200)
      ).body.filter((r: RoleResponse) => r.name === 'Trưởng nhóm');
      // On the channel and its category: a synced channel reads the category's.
      const where = [w.hoiDap.id, w.hoiDap.parent_id].filter((x) => x !== null);
      await db.insert(channelPermissionOverwrites).values(
        where.map((id) => ({
          channelId: BigInt(id),
          targetId: BigInt(truongNhom.id),
          targetType: OverwriteTargetCode.role,
          allow: 0n,
          deny: P.MANAGE_MESSAGES,
        })),
      );
      await app.get(PermissionCache).invalidateServer(w.serverId);
      const m = await post(w.binh, w.hoiDap.id, 'Bình nói');
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      expect((await targetOf('message', m))[0]!.adminOnly).toBe(true);
    });

    it('AC4: a moderator’s or the Owner’s message, or any DM message → admin queue only, not in the tab', async () => {
      const w = await sampleServer();
      const ofBinh = await post(w.binh, w.hoiDap.id, 'Bình nói');
      const ofAn = await post(w.an, w.hoiDap.id, 'An nói');
      await reportMessage(w.quan, w.hoiDap.id, ofBinh).expect(204);
      await reportMessage(w.quan, w.hoiDap.id, ofAn).expect(204);
      const [b] = await targetOf('message', ofBinh);
      const [a] = await targetOf('message', ofAn);
      expect(b!.adminOnly).toBe(true);
      expect(a!.adminOnly).toBe(true);
      for (const who of [w.an, w.tuan, w.binh])
        expect(await list(who, w)).toEqual({
          targets: [],
          open_count: 0,
          next_cursor: null,
        });
      expect(code(await one(w.tuan, w, b!.id.toString()))).toBe(
        ErrorCode.NotFound,
      );
    });

    it('AC4 (CR-28 #44a): a timed-out moderator is still a moderator', async () => {
      const w = await sampleServer();
      await db
        .update(serverMembers)
        .set({ timeoutUntil: new Date(Date.now() + 60 * 60_000) })
        .where(
          and(
            eq(serverMembers.serverId, w.serverId),
            eq(serverMembers.userId, w.binh.userId),
          ),
        );
      const m = await post(w.binh, w.hoiDap.id, 'trước khi bị khóa');
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      expect((await targetOf('message', m))[0]!.adminOnly).toBe(true);
    });

    it('AC5: the tab shows the evidence and never who reported', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      await reportMessage(w.quan, w.hoiDap.id, m, 'other', 'Bán đề thi').expect(
        204,
      );
      const page = await list(w.binh, w);
      const [row] = page.targets;
      const detail = (await one(w.binh, w, row!.id).expect(200)).body;
      for (const body of [page, detail]) {
        expect(JSON.stringify(body)).not.toContain(w.quan.id);
        expect(JSON.stringify(body)).not.toContain('Quân');
      }
      expect(detail).toMatchObject({
        reports: [{ reason: 'other', description: 'Bán đề thi' }],
      });
    });

    it('AC6: Bình has MANAGE_MESSAGES but cannot view #ban-quan-tri → does not see its reports; Tuấn does', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.banQuanTri.id, 'Đề thi thật đây');
      await reportMessage(w.mai, w.banQuanTri.id, m).expect(204);
      const [t] = await targetOf('message', m);
      expect(await list(w.binh, w)).toMatchObject({
        targets: [],
        open_count: 0,
      });
      expect(code(await one(w.binh, w, t!.id.toString()))).toBe(
        ErrorCode.NotFound,
      );
      expect(
        code(await act(w.binh, w, t!.id.toString(), { action: 'dismiss' })),
      ).toBe(ErrorCode.NotFound);
      const tuan = await list(w.tuan, w);
      expect(tuan.open_count).toBe(1);
      expect(tuan.targets.map((x) => x.id)).toEqual([t!.id.toString()]);
    });

    it('CR-28 #43a: a member without MANAGE_MESSAGES gets an empty list; a non-member 40401', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      expect(await list(w.mai, w)).toEqual({
        targets: [],
        open_count: 0,
        next_cursor: null,
      });
      const outsider = await signedIn('Người ngoài');
      expect(
        code(await outsider.get(ReportRoutes.list.replace(':id', w.server.id))),
      ).toBe(ErrorCode.NotFound);
    });

    it('CR-28 #44a: nobody sees a target about themselves', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      // Khánh becomes a moderator after the report: the target stays in the tab, not for him.
      const [quanTri] = (
        await w.an.get(RoleRoutes.list.replace(':id', w.server.id)).expect(200)
      ).body.filter((r: RoleResponse) => r.name === 'Quản trị');
      await db.insert(serverMemberRoles).values({
        serverId: w.serverId,
        userId: w.khanh.userId,
        roleId: BigInt(quanTri.id),
      });
      await app.get(PermissionCache).invalidateServer(w.serverId);
      expect((await list(w.khanh, w)).open_count).toBe(0);
      expect((await list(w.tuan, w)).open_count).toBe(1);
    });

    it('"Đang chờ" by first report, oldest first, one row per target; ?message_id= and paging', async () => {
      const w = await sampleServer();
      const m1 = await post(w.khanh, w.hoiDap.id, 'một');
      const m2 = await post(w.lan, w.hoiDap.id, 'hai');
      await reportMessage(w.quan, w.hoiDap.id, m1, 'cheating').expect(204);
      await reportMessage(w.quan, w.hoiDap.id, m2, 'spam').expect(204);
      await reportMessage(w.mai, w.hoiDap.id, m1, 'scam').expect(204);
      const all = await list(w.binh, w);
      expect(all.open_count).toBe(2);
      expect(
        all.targets.map((t) => [t.message_id, t.report_count, t.reasons]),
      ).toEqual([
        [m1, 2, ['cheating', 'scam']],
        [m2, 1, ['spam']],
      ]);
      const first = await list(w.binh, w, '?limit=1');
      expect(first.targets.map((t) => t.message_id)).toEqual([m1]);
      const second = await list(
        w.binh,
        w,
        `?limit=1&after=${encodeURIComponent(first.next_cursor!)}`,
      );
      expect(second.targets.map((t) => t.message_id)).toEqual([m2]);
      expect(second.next_cursor).toBeNull();
      const ofM2 = await list(w.binh, w, `?message_id=${m2}`);
      expect(ofM2.targets.map((t) => t.message_id)).toEqual([m2]);
      expect(ofM2.open_count).toBe(2); // the badge stays the whole queue
    });
  });

  describe('handling (POST …/actions)', () => {
    it('AC7: two reports, one row "2 báo cáo"; Bỏ qua closes both, each reporter gets one report_reviewed', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      await reportMessage(w.quan, w.hoiDap.id, m, 'cheating').expect(204);
      await reportMessage(w.mai, w.hoiDap.id, m, 'scam').expect(204);
      const [row] = (await list(w.binh, w)).targets;
      expect(row).toMatchObject({ report_count: 2 });

      const done = (
        await act(w.binh, w, row!.id, { action: 'dismiss' }).expect(200)
      ).body as ReportTargetDetail;
      expect(done).toMatchObject({
        status: 'handled',
        available_actions: [],
        result: {
          handled_by: { kind: 'member', user: { id: w.binh.id } },
          handled_via: 'reports',
          actions: [{ type: 'dismiss' }],
        },
      });
      for (const who of [w.quan, w.mai]) {
        const items = await itemsOf(who, 'report_reviewed');
        expect(items.map((i) => i.data)).toEqual([
          {
            target_type: 'message',
            subject_id: w.khanh.id,
            server_id: w.server.id,
            channel_id: w.hoiDap.id,
          },
        ]);
      }
      expect(await list(w.binh, w)).toMatchObject({
        targets: [],
        open_count: 0,
      });
      const handled = await list(w.binh, w, '?status=handled');
      expect(handled.targets.map((t) => t.id)).toEqual([row!.id]);
      // A later action on it → 40901; the detail tells who did it (handled-by-other).
      expect(code(await act(w.tuan, w, row!.id, { action: 'dismiss' }))).toBe(
        ErrorCode.Conflict,
      );
      expect(
        ((await one(w.tuan, w, row!.id).expect(200)).body as ReportTargetDetail)
          .result,
      ).toMatchObject({ handled_by: { user: { display_name: 'Bình' } } });
    });

    it('one report_reviewed that fails to write does not cost the other reporters theirs', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      await reportMessage(w.mai, w.hoiDap.id, m).expect(204);
      const [t] = await targetOf('message', m);
      const notifications = app.get(NotificationService);
      const real = notifications.create.bind(notifications);
      const spy = vi
        .spyOn(notifications, 'create')
        .mockImplementation((userId, ...rest) =>
          userId === w.quan.userId
            ? Promise.reject(new Error('down'))
            : real(userId, ...rest),
        );
      try {
        await act(w.binh, w, t!.id.toString(), { action: 'dismiss' }).expect(
          200,
        );
      } finally {
        spy.mockRestore();
      }
      expect(await itemsOf(w.mai, 'report_reviewed')).toHaveLength(1);
    });

    it('close (the admin’s decision, #176) closes nothing while the Báo cáo screen is acting on the target', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      const [t] = await targetOf('message', m);
      const store = app.get(KeyValueStore);
      const key = `report-acting:${t!.id}`;
      await store.setIfAbsent(key, w.binh.id, 60);
      try {
        expect(
          await app.get(ReportsService).close(t!.id, {
            status: 'dismissed',
            handledBy: 1n,
            via: 'admin',
            actions: [{ type: 'dismiss' }],
          }),
        ).toBeUndefined();
      } finally {
        await store.delete(key);
      }
      expect((await targetOf('message', m))[0]!.status).toBe('open');
    });

    it('no report_reviewed for a reporter who left the server, nor for a purged account (CR-28 #45d)', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      await reportMessage(w.mai, w.hoiDap.id, m).expect(204);
      await reportMessage(w.lan, w.hoiDap.id, m).expect(204);
      await db
        .delete(serverMembers)
        .where(
          and(
            eq(serverMembers.serverId, w.serverId),
            eq(serverMembers.userId, w.mai.userId),
          ),
        );
      await db
        .update(users)
        .set({ accountStatus: 'deleted' })
        .where(eq(users.id, w.lan.userId));
      const [t] = await targetOf('message', m);
      await act(w.binh, w, t!.id.toString(), { action: 'dismiss' }).expect(200);
      expect(await itemsOf(w.quan, 'report_reviewed')).toHaveLength(1);
      expect(await itemsOf(w.mai, 'report_reviewed')).toEqual([]);
      expect(await itemsOf(w.lan, 'report_reviewed')).toEqual([]);
      const [row] = await db
        .select()
        .from(reports)
        .where(
          and(
            eq(reports.reportTargetId, t!.id),
            eq(reports.reporterId, w.lan.userId),
          ),
        );
      expect(row).toBeDefined();
    });

    it('Xóa tin nhắn: deletes the message and closes the target as the screen’s decision, no audit entry (CR-28 #45c)', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      const [t] = await targetOf('message', m);
      const auditOf = () =>
        db.select().from(auditLogs).where(eq(auditLogs.serverId, w.serverId));
      const before = await auditOf();
      const done = (
        await act(w.binh, w, t!.id.toString(), {
          action: 'delete_message',
        }).expect(200)
      ).body as ReportTargetDetail;
      expect(done.result).toMatchObject({
        handled_via: 'reports',
        actions: [{ type: 'delete_message' }],
      });
      expect(done.message_exists).toBe(false);
      expect(await auditOf()).toHaveLength(before.length);
    });

    it('CR-28 #45b: Xóa tin on a message its author deleted → 40401; with a timeout the delete part is skipped', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      await deleteMessage(w.khanh, w.hoiDap.id, m).expect(204);
      const [t] = await targetOf('message', m);
      const id = t!.id.toString();
      expect(code(await act(w.binh, w, id, { action: 'delete_message' }))).toBe(
        ErrorCode.NotFound,
      );
      const done = (
        await act(w.binh, w, id, {
          action: 'timeout',
          level: '1h',
          delete_message: true,
        }).expect(200)
      ).body as ReportTargetDetail;
      expect(done.result!.actions).toEqual([
        { type: 'timeout', level: '1h', timeout_until: expect.any(String) },
      ]);
    });

    it('Tạm khóa 1 giờ + "Xóa cả tin bị báo cáo": one decision, the timeout via moderation (audit, item)', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      const [t] = await targetOf('message', m);
      const before = Date.now();
      const done = (
        await act(w.binh, w, t!.id.toString(), {
          action: 'timeout',
          level: '1h',
          reason: 'Bán đề thi',
          delete_message: true,
        }).expect(200)
      ).body as ReportTargetDetail;
      expect(done.result).toMatchObject({
        handled_via: 'reports',
        actions: [{ type: 'delete_message' }, { type: 'timeout', level: '1h' }],
      });
      const until = Date.parse(
        (done.result!.actions[1] as { timeout_until: string }).timeout_until,
      );
      expect(until - before).toBeGreaterThanOrEqual(60 * 60_000 - 1000);
      expect(done.subject_member).toMatchObject({ in_server: true });
      expect(done.subject_member!.timeout_until).not.toBeNull();
      const [member] = await db
        .select()
        .from(serverMembers)
        .where(
          and(
            eq(serverMembers.serverId, w.serverId),
            eq(serverMembers.userId, w.khanh.userId),
          ),
        );
      expect(member!.timeoutReason).toBe('Bán đề thi');
      const entries = await db
        .select()
        .from(auditLogs)
        .where(eq(auditLogs.serverId, w.serverId));
      expect(entries.map((e) => e.actionType)).toContain('MEMBER_TIMEOUT');
      const moderation = await db
        .select()
        .from(notifications)
        .where(
          and(
            eq(notifications.userId, w.khanh.userId),
            eq(notifications.type, 'moderation'),
          ),
        );
      expect(moderation).toHaveLength(1);
    });

    it('Cấm with "Xóa tin nhắn gần đây" 7 ngày: the reported message goes with it, recorded as deleted (CR-28 #45a), closed once', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      const other = await post(w.khanh, w.hoiDap.id, 'Bán đề lần 2');
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      await reportMessage(w.quan, w.hoiDap.id, other, 'spam').expect(204);
      const [t] = await targetOf('message', m);
      const done = (
        await act(w.tuan, w, t!.id.toString(), {
          action: 'ban',
          delete_message_days: 7,
          delete_message: false,
        }).expect(200)
      ).body as ReportTargetDetail;
      expect(done.result).toMatchObject({
        handled_via: 'reports',
        actions: [
          { type: 'delete_message' },
          { type: 'ban', delete_message_days: 7 },
        ],
      });
      expect(await itemsOf(w.quan, 'report_reviewed')).toHaveLength(2);
      // The other message of Khánh was deleted by the ban: its target closes "in the channel".
      const [o] = await targetOf('message', other);
      expect(o).toMatchObject({
        status: 'actioned',
        handledVia: 'channel',
        handledBy: w.tuan.userId,
        actions: [{ type: 'delete_message' }],
      });
    });

    it('Mời ra: closes only the target viewed; another of the same person stays, "không còn ở server", no Xử lý', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      await w.quan
        .post(ReportRoutes.create)
        .send({
          target_type: 'user',
          user_id: w.khanh.id,
          server_id: w.server.id,
          reason: 'spam',
        })
        .expect(204);
      const [t] = await targetOf('message', m);
      const done = (
        await act(w.tuan, w, t!.id.toString(), { action: 'kick' }).expect(200)
      ).body as ReportTargetDetail;
      expect(done.result!.actions).toEqual([{ type: 'kick' }]);
      const [profile] = await targetOf('user', w.khanh.id);
      expect(profile!.status).toBe('open');
      const detail = (await one(w.tuan, w, profile!.id.toString()).expect(200))
        .body as ReportTargetDetail;
      expect(detail.subject_member).toEqual({
        in_server: false,
        timeout_until: null,
      });
      expect(detail.available_actions).toEqual(['dismiss']);
      expect(detail.outranked).toBe(false);
    });

    it('hierarchy and permissions: Bình sees what he may do; above him → outranked, 40301; no KICK → 40302; nothing closes', async () => {
      const w = await sampleServer();
      const ofKhanh = await post(w.khanh, w.hoiDap.id, 'Khánh');
      const ofLan = await post(w.lan, w.hoiDap.id, 'Lan');
      await reportMessage(w.quan, w.hoiDap.id, ofKhanh).expect(204);
      await reportMessage(w.quan, w.hoiDap.id, ofLan).expect(204);
      const [k] = await targetOf('message', ofKhanh);
      const [l] = await targetOf('message', ofLan);
      const asBinh = (await one(w.binh, w, k!.id.toString()).expect(200))
        .body as ReportTargetDetail;
      expect(asBinh.available_actions).toEqual([
        'dismiss',
        'delete_message',
        'timeout',
      ]);
      const asTuan = (await one(w.tuan, w, k!.id.toString()).expect(200))
        .body as ReportTargetDetail;
      expect(asTuan.available_actions).toEqual([
        'dismiss',
        'delete_message',
        'timeout',
        'kick',
        'ban',
      ]);
      expect(
        code(await act(w.binh, w, k!.id.toString(), { action: 'kick' })),
      ).toBe(ErrorCode.Forbidden);
      const above = (await one(w.binh, w, l!.id.toString()).expect(200))
        .body as ReportTargetDetail;
      expect(above).toMatchObject({
        outranked: true,
        available_actions: ['dismiss', 'delete_message'],
      });
      expect(
        code(
          await act(w.binh, w, l!.id.toString(), {
            action: 'timeout',
            level: '1h',
            delete_message: true,
          }),
        ),
      ).toBe(ErrorCode.InsufficientRoleHierarchy);
      expect((await targetOf('message', ofLan))[0]!.status).toBe('open');
      expect(
        await db
          .select()
          .from(messages)
          .where(inArray(messages.id, [BigInt(ofLan)]))
          .then((r) => r[0]!.deletedAt),
      ).toBeNull();
    });
  });

  describe('outside the Báo cáo screen', () => {
    it('AC8: a moderator deleting the reported message in the channel closes it ("đã xóa tin trong kênh"), reporters get report_reviewed', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      await deleteMessage(w.binh, w.hoiDap.id, m).expect(204);
      const [t] = await targetOf('message', m);
      expect(t).toMatchObject({
        status: 'actioned',
        handledVia: 'channel',
        handledBy: w.binh.userId,
        actions: [{ type: 'delete_message' }],
      });
      expect(await itemsOf(w.quan, 'report_reviewed')).toHaveLength(1);
    });

    it('CR-28 #44e: deleting a moderator’s message with an admin-only report does not close it', async () => {
      const w = await sampleServer();
      const m = await post(w.binh, w.hoiDap.id, 'Bình nói');
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      await deleteMessage(w.tuan, w.hoiDap.id, m).expect(204);
      expect((await targetOf('message', m))[0]!.status).toBe('open');
    });

    it('AC9: banning or kicking the reported person from the members list leaves the report pending', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      await w.tuan
        .put(
          BanRoutes.one
            .replace(':id', w.server.id)
            .replace(':userId', w.khanh.id),
        )
        .send({ delete_message_days: 0 })
        .expect(204);
      const [t] = await targetOf('message', m);
      expect(t!.status).toBe('open');
      const detail = (await one(w.tuan, w, t!.id.toString()).expect(200))
        .body as ReportTargetDetail;
      expect(detail.subject_member).toEqual({
        in_server: false,
        timeout_until: null,
      });
      expect(detail.available_actions).toEqual(['dismiss', 'delete_message']);
    });

    it('a ban from the members list with "Xóa tin nhắn gần đây" closes the reports of the deleted messages', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      await w.tuan
        .put(
          BanRoutes.one
            .replace(':id', w.server.id)
            .replace(':userId', w.khanh.id),
        )
        .send({ delete_message_days: 1 })
        .expect(204);
      expect((await targetOf('message', m))[0]).toMatchObject({
        status: 'actioned',
        handledVia: 'channel',
        handledBy: w.tuan.userId,
      });
    });

    it('a timeout from the members list leaves it pending: "đang bị tạm khóa tới …"', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Bán đề');
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      const until = new Date(Date.now() + 60 * 60_000).toISOString();
      await w.binh
        .patch(
          MemberRoutes.member
            .replace(':id', w.server.id)
            .replace(':userId', w.khanh.id),
        )
        .send({ timeout_until: until })
        .expect(200);
      const [t] = await targetOf('message', m);
      const detail = (await one(w.binh, w, t!.id.toString()).expect(200))
        .body as ReportTargetDetail;
      expect(detail.status).toBe('open');
      expect(detail.subject_member).toEqual({
        in_server: true,
        timeout_until: until,
      });
    });
  });

  describe('reports_pending (REQ-NOTIF-05)', () => {
    it('once when a viewer’s queue goes from empty to not, again only after it is empty; never for the reporter (CR-28 #44d)', async () => {
      const w = await sampleServer();
      const m1 = await post(w.khanh, w.hoiDap.id, 'một');
      const m2 = await post(w.khanh, w.hoiDap.id, 'hai');
      await reportMessage(w.binh, w.hoiDap.id, m1).expect(204);
      await reportMessage(w.quan, w.hoiDap.id, m2).expect(204);
      expect(await itemsOf(w.binh, 'reports_pending')).toEqual([]);
      for (const who of [w.tuan, w.an]) {
        const items = await itemsOf(who, 'reports_pending');
        expect(items.map((i) => i.data)).toEqual([{ server_id: w.server.id }]);
      }
      // Quân reported, but sees no queue; Bình's queue already held his own report's target.
      expect(await itemsOf(w.quan, 'reports_pending')).toEqual([]);

      for (const t of (await list(w.tuan, w)).targets)
        await act(w.tuan, w, t.id, { action: 'dismiss' }).expect(200);
      const m3 = await post(w.khanh, w.hoiDap.id, 'ba');
      await reportMessage(w.quan, w.hoiDap.id, m3).expect(204);
      expect(await itemsOf(w.tuan, 'reports_pending')).toHaveLength(2);
    });
  });

  describe('evidence images (CR-28 #43e)', () => {
    it('read through the report after the message is deleted; the sweep keeps them while the report holds them', async () => {
      const w = await sampleServer();
      const m = await post(w.khanh, w.hoiDap.id, 'Ảnh đề thi');
      const imageId = ids.next();
      await db.insert(attachments).values({
        id: imageId,
        uploaderId: w.khanh.userId,
        purpose: 'message',
        channelId: BigInt(w.hoiDap.id),
        messageId: BigInt(m),
        filename: 'de-thi.png',
        contentType: 'image/png',
        sizeBytes: 3,
        width: 4,
        height: 3,
        storageKey: `attachments/${imageId}/original.png`,
        thumbnailKey: `attachments/${imageId}/thumbnail.webp`,
        scanStatus: 'clean',
      });
      await storage.put(
        `attachments/${imageId}/original.png`,
        Buffer.from('png'),
        'image/png',
      );
      await reportMessage(w.quan, w.hoiDap.id, m).expect(204);
      await deleteMessage(w.khanh, w.hoiDap.id, m).expect(204);
      const [t] = await targetOf('message', m);
      const detail = (await one(w.binh, w, t!.id.toString()).expect(200))
        .body as ReportTargetDetail;
      const shown =
        detail.evidence.kind === 'message'
          ? detail.evidence.messages.find((x) => x.reported)!
          : undefined;
      expect(shown!.attachments).toEqual([
        expect.objectContaining({
          id: imageId.toString(),
          url: `/servers/${w.server.id}/reports/${t!.id}/attachments/${imageId}/original`,
        }),
      ]);
      await w.binh.get(shown!.attachments[0]!.url).expect(302);
      // The message route no longer serves it; nor does the report route for a non-moderator.
      expect(code(await w.binh.get(`/attachments/${imageId}/original`))).toBe(
        ErrorCode.NotFound,
      );
      expect(code(await w.mai.get(shown!.attachments[0]!.url))).toBe(
        ErrorCode.NotFound,
      );

      // 31 days after the delete the sweep would take it, but the report holds it.
      await db
        .update(messages)
        .set({ deletedAt: new Date(Date.now() - 31 * DAY_MS) })
        .where(eq(messages.id, BigInt(m)));
      const sweeper = app.get(AttachmentsService);
      await sweeper.sweep();
      expect(
        await db.select().from(attachments).where(eq(attachments.id, imageId)),
      ).toHaveLength(1);
      // Handled more than a year ago: it goes.
      await act(w.binh, w, t!.id.toString(), { action: 'dismiss' }).expect(200);
      await db
        .update(reportTargets)
        .set({ handledAt: new Date(Date.now() - 366 * DAY_MS) })
        .where(eq(reportTargets.id, t!.id));
      await sweeper.sweep();
      expect(
        await db.select().from(attachments).where(eq(attachments.id, imageId)),
      ).toEqual([]);
    });
  });
});

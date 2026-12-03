import { randomInt, randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import {
  ADMIN_SESSION_COOKIE,
  AdminAccountRoutes,
  AdminAuthRoutes,
  AdminReportRoutes,
  ErrorCode,
  type AdminAccountList,
  type AdminReportCaseNos,
  type AdminReportCounts,
  type AdminReportDetail,
  type AdminReportListResponse,
  type ReportReason,
  type ReportTargetType,
} from '@nezfocus/shared';
import { eq } from 'drizzle-orm';
import request from 'supertest';
import { Clock } from '../src/common/clock.js';
import { SnowflakeGenerator } from '../src/common/snowflake.js';
import { DB, type Db } from '../src/db/db.module.js';
import { AdminAccountsService } from '../src/modules/admin/admin-accounts.service.js';
import { platformAuditLogs } from '../src/modules/admin/admin.schema.js';
import { channelRecipients } from '../src/modules/channels/dm.schema.js';
import { messages } from '../src/modules/messaging/messages.schema.js';
import {
  reportTargets,
  reports,
  type StoredEvidence,
} from '../src/modules/safety/reports.schema.js';
import {
  channels,
  roles,
  serverMembers,
  servers,
} from '../src/modules/servers/servers.schema.js';
import { users } from '../src/modules/users/users.schema.js';
import { createTestApp, uniqueEmail } from './helpers.js';

const PASSWORD = 'Quantri@2026';
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const randomIp = () => `198.51.${randomInt(0, 256)}.${randomInt(1, 255)}`;

// REQ-ADMIN-03 read side (P4-A4.1 #174) through HTTP and Postgres; needs `pnpm dev:infra`.
// The database is shared and the queue is platform-wide: each test builds its own small world
// and narrows the queue with `subject` or a case number, or compares counts before and after.
describe('Admin report queue (e2e)', () => {
  let app: INestApplication;
  let db: Db;
  let ids: SnowflakeGenerator;
  let cookie: string;
  let admin: { id: bigint; name: string };
  let now = new Date('2026-10-19T14:40:00.000Z'); // 21:40 in Hà Nội (spec W1, world A)

  beforeAll(async () => {
    ({ app } = await createTestApp((b) =>
      b.overrideProvider(Clock).useValue({ now: () => now }),
    ));
    db = app.get(DB);
    ids = app.get(SnowflakeGenerator);
    const email = uniqueEmail('admin');
    const name = `Hiếu ${randomUUID().slice(0, 6)}`;
    const made = await app
      .get(AdminAccountsService)
      .create({ email, displayName: name, password: PASSWORD });
    admin = { id: BigInt(made.id), name };
    const res = await request(app.getHttpServer())
      .post(`/api/v1${AdminAuthRoutes.login}`)
      .set('X-Forwarded-For', randomIp())
      .send({ email, password: PASSWORD })
      .expect(200);
    cookie = ([] as string[])
      .concat(res.headers['set-cookie'] ?? [])
      .find((c) => c.startsWith(`${ADMIN_SESSION_COOKIE}=`))!
      .split(';')[0]!;
  });

  afterAll(async () => {
    await app.close();
  });

  const get = (path: string) =>
    request(app.getHttpServer()).get(`/api/v1${path}`).set('Cookie', cookie);
  const list = async (query: Record<string, string>) =>
    (await get(AdminReportRoutes.list).query(query).expect(200))
      .body as AdminReportListResponse;
  const detail = async (caseNo: number) =>
    (
      await get(
        AdminReportRoutes.one.replace(':caseNo', String(caseNo)),
      ).expect(200)
    ).body as AdminReportDetail;
  const counts = async () =>
    (await get(AdminReportRoutes.counts).expect(200)).body as AdminReportCounts;

  const person = async (
    displayName: string,
    accountStatus = 'active',
  ): Promise<{ id: bigint; username: string }> => {
    const id = ids.next();
    const username = `w1_${randomUUID().slice(0, 8)}`;
    await db
      .insert(users)
      .values({ id, username, displayName, accountStatus, createdAt: now });
    return { id, username };
  };

  const serverWith = async (
    name: string,
    ownerId: bigint,
    members: bigint[],
  ) => {
    const id = ids.next();
    await db.insert(servers).values({ id, name, ownerId });
    await db
      .insert(roles)
      .values({ id, serverId: id, name: '@everyone', permissions: 0n });
    await db
      .insert(serverMembers)
      .values(
        [ownerId, ...members].map((userId) => ({ serverId: id, userId })),
      );
    const channelId = ids.next();
    await db
      .insert(channels)
      .values({ id: channelId, serverId: id, type: 1, name: 'hoi-dap' });
    return { id, channelId };
  };

  const dm = async (a: bigint, b: bigint) => {
    const channelId = ids.next();
    await db.insert(channels).values({ id: channelId, type: 3 });
    await db.insert(channelRecipients).values([
      { channelId, userId: a },
      { channelId, userId: b },
    ]);
    return channelId;
  };

  const message = async (
    channelId: bigint,
    authorId: bigint,
    content: string,
  ) => {
    const id = ids.next();
    await db.insert(messages).values({ id, channelId, authorId, content });
    return id;
  };

  const messageEvidence = (
    channelId: bigint,
    messageId: bigint,
    author: { id: bigint; username: string },
    content: string,
    takenAt: Date,
  ): StoredEvidence => ({
    kind: 'message',
    taken_at: takenAt.toISOString(),
    channel: { id: String(channelId), name: 'hoi-dap' },
    message_id: String(messageId),
    messages: [
      {
        id: String(messageId),
        author: {
          id: String(author.id),
          username: author.username,
          display_name: 'Khánh',
          avatar: null,
        },
        type: 'default',
        content,
        attachments: [],
        created_at: takenAt.toISOString(),
        edited_at: null,
      },
    ],
  });

  type Filed = {
    targetType?: ReportTargetType;
    targetId: bigint;
    serverId?: bigint | null;
    channelId?: bigint | null;
    subjectId?: bigint | null;
    adminOnly?: boolean;
    at: Date;
    evidence: StoredEvidence;
    reports: { reporterId: bigint; reason: ReportReason; at?: Date }[];
    handled?: {
      status: 'actioned' | 'dismissed';
      by: bigint;
      via: 'admin' | 'reports' | 'channel';
      at: Date;
    };
  };

  const file = async (f: Filed) => {
    const id = ids.next();
    const [row] = await db
      .insert(reportTargets)
      .values({
        id,
        targetType: f.targetType ?? 'message',
        targetId: f.targetId,
        serverId: f.serverId ?? null,
        channelId: f.channelId ?? null,
        subjectId: f.subjectId ?? null,
        adminOnly: f.adminOnly ?? false,
        firstReportedAt: f.at,
        ...(f.handled && {
          status: f.handled.status,
          handledBy: f.handled.by,
          handledVia: f.handled.via,
          handledAt: f.handled.at,
          actions: [
            {
              type:
                f.handled.status === 'dismissed' ? 'dismiss' : 'delete_message',
            },
          ],
        }),
      })
      .returning();
    for (const r of f.reports)
      await db.insert(reports).values({
        id: ids.next(),
        reportTargetId: id,
        reporterId: r.reporterId,
        targetType: f.targetType ?? 'message',
        targetId: f.targetId,
        serverId: f.serverId ?? null,
        reason: r.reason,
        evidence: f.evidence,
        createdAt: r.at ?? f.at,
      });
    return { id, caseNo: row!.caseNo };
  };

  // Khánh posts in An's server; Hà and Mai report it. World A in miniature.
  const world = async () => {
    const [an, ha, mai, khanh] = await Promise.all([
      person('An'),
      person('Hà'),
      person('Mai'),
      person('Khánh'),
    ]);
    const server = await serverWith('Ôn thi Giải tích 2', an.id, [
      ha.id,
      mai.id,
      khanh.id,
    ]);
    const say = async (content: string) =>
      message(server.channelId, khanh.id, content);
    const fileMessage = async (
      content: string,
      at: Date,
      extra: Partial<Filed> = {},
    ) => {
      const messageId = await say(content);
      return file({
        targetId: messageId,
        serverId: server.id,
        channelId: server.channelId,
        subjectId: khanh.id,
        at,
        evidence: messageEvidence(
          server.channelId,
          messageId,
          khanh,
          content,
          at,
        ),
        reports: [
          { reporterId: ha.id, reason: 'cheating' },
          {
            reporterId: mai.id,
            reason: 'scam',
            at: new Date(at.getTime() + 2 * MINUTE),
          },
        ],
        ...extra,
      });
    };
    return { an, ha, mai, khanh, server, fileMessage };
  };

  it('AC8: a moderated case joins "Cần admin" just over 24 hours after its first report', async () => {
    const w = await world();
    const firstAt = new Date(now.getTime() - DAY + MINUTE); // 20:07 → due at 20:07 next day
    const c = await w.fileMessage('Bán đề thi giữa kỳ có đáp án 50k', firstAt);
    const before = await counts();
    const needsAdmin = () =>
      list({ subject: String(w.khanh.id) }).then((r) =>
        r.items.map((i) => i.case_no),
      );

    expect(await needsAdmin()).toEqual([]);
    expect((await list({ subject: String(w.khanh.id) })).not_due_count).toBe(1);

    now = new Date(firstAt.getTime() + DAY + 1000);
    try {
      const after = await list({ subject: String(w.khanh.id) });
      expect(after.items.map((i) => [i.case_no, i.overdue, i.scope])).toEqual([
        [c.caseNo, true, 'moderated'],
      ]);
      expect(after.not_due_count).toBe(0);
      expect(
        (await counts()).needs_admin - before.needs_admin,
      ).toBeGreaterThanOrEqual(1);
    } finally {
      now = new Date('2026-10-19T14:40:00.000Z');
    }
  });

  it('AC5: a report in a DM is "Chỉ admin", place "Tin nhắn riêng" between the two', async () => {
    const [phong, an] = await Promise.all([person('Phong'), person('An')]);
    const channelId = await dm(phong.id, an.id);
    const messageId = await message(
      channelId,
      phong.id,
      'Mai lên lớp biết tay',
    );
    const at = new Date(now.getTime() - 2 * DAY);
    const c = await file({
      targetId: messageId,
      channelId,
      subjectId: phong.id,
      at,
      evidence: messageEvidence(
        channelId,
        messageId,
        phong,
        'Mai lên lớp biết tay',
        at,
      ),
      reports: [{ reporterId: an.id, reason: 'harassment' }],
    });

    const [row] = (await list({ subject: String(phong.id) })).items;
    expect(row).toMatchObject({
      case_no: c.caseNo,
      scope: 'admin_only',
      admin_only_reason: 'dm',
      overdue: false,
      place: { kind: 'dm', between: [phong.username, an.username] },
      subject: { id: String(phong.id), username: phong.username },
      reasons: ['harassment'],
      report_count: 1,
    });
  });

  it('AC6: "#57" or "57" finds the case on either tab; an unknown number finds nothing', async () => {
    const w = await world();
    const c = await w.fileMessage('Bán đề', new Date(now.getTime() - 3 * DAY), {
      handled: { status: 'dismissed', by: w.an.id, via: 'reports', at: now },
    });

    for (const q of [`#${c.caseNo}`, String(c.caseNo)]) {
      const open = await list({ status: 'open', q });
      expect(open.items.map((i) => [i.case_no, i.status])).toEqual([
        [c.caseNo, 'handled'],
      ]);
    }
    expect((await list({ q: '#999999999' })).items).toEqual([]);
    await get(AdminReportRoutes.one.replace(':caseNo', '999999999')).expect(
      404,
    );
  });

  it('AC7: a message reported again after its case closed gets a new case number', async () => {
    const w = await world();
    const content = 'Bán đề có đáp án';
    const messageId = await message(w.server.channelId, w.khanh.id, content);
    const at = new Date(now.getTime() - 3 * DAY);
    const base = {
      targetId: messageId,
      serverId: w.server.id,
      channelId: w.server.channelId,
      subjectId: w.khanh.id,
      evidence: messageEvidence(
        w.server.channelId,
        messageId,
        w.khanh,
        content,
        at,
      ),
      reports: [{ reporterId: w.ha.id, reason: 'cheating' as const }],
    };
    const first = await file({
      ...base,
      at,
      handled: {
        status: 'actioned',
        by: admin.id,
        via: 'admin',
        at: new Date(at.getTime() + DAY),
      },
    });
    const again = await file({
      ...base,
      at: new Date(now.getTime() - 2 * DAY),
    });

    expect(again.caseNo).not.toBe(first.caseNo);
    const open = await list({
      status: 'open',
      scope: 'all',
      subject: String(w.khanh.id),
    });
    expect(open.items.map((i) => i.case_no)).toEqual([again.caseNo]);
  });

  it('orders the waiting tab oldest first and the handled tab last handled first, with the real handler', async () => {
    const w = await world();
    const older = await w.fileMessage('một', new Date(now.getTime() - 3 * DAY));
    const newer = await w.fileMessage('hai', new Date(now.getTime() - 2 * DAY));
    const byAdmin = await w.fileMessage(
      'ba',
      new Date(now.getTime() - 5 * DAY),
      {
        handled: {
          status: 'dismissed',
          by: admin.id,
          via: 'admin',
          at: new Date(now.getTime() - DAY),
        },
      },
    );
    const byModerator = await w.fileMessage(
      'bốn',
      new Date(now.getTime() - 5 * DAY),
      {
        handled: {
          status: 'actioned',
          by: w.an.id,
          via: 'channel',
          at: new Date(now.getTime() - 2 * DAY),
        },
      },
    );
    const subject = String(w.khanh.id);

    expect((await list({ subject })).items.map((i) => i.case_no)).toEqual([
      older.caseNo,
      newer.caseNo,
    ]);

    const handled = await list({ status: 'handled', subject });
    expect(handled.items.map((i) => [i.case_no, i.handled?.by])).toEqual([
      [
        byAdmin.caseNo,
        { kind: 'admin', id: String(admin.id), name: admin.name },
      ],
      [
        byModerator.caseNo,
        { kind: 'moderator', id: String(w.an.id), username: w.an.username },
      ],
    ]);
    expect(
      (
        await list({ status: 'handled', subject, handled_by: 'moderator' })
      ).items.map((i) => i.case_no),
    ).toEqual([byModerator.caseNo]);
    expect(
      (
        await list({
          status: 'handled',
          subject,
          handled_by: `admin:${admin.id}`,
        })
      ).items.map((i) => i.case_no),
    ).toEqual([byAdmin.caseNo]);
    expect(
      (await list({ status: 'handled', subject, scope: 'admin_only' })).items,
    ).toEqual([]);
  });

  it('filters by type, reason and part of a username; pages report the total', async () => {
    const w = await world();
    await w.fileMessage('một', new Date(now.getTime() - 3 * DAY));
    await w.fileMessage('hai', new Date(now.getTime() - 3 * DAY + MINUTE));
    const subject = String(w.khanh.id);

    const page = await list({ subject, scope: 'all', page_size: '25' });
    expect([page.total, page.page_size, page.items.length]).toEqual([2, 25, 2]);
    expect((await list({ subject, scope: 'all', type: 'user' })).total).toBe(0);
    expect(
      (await list({ subject, scope: 'all', reason: 'scam,spam' })).total,
    ).toBe(2);
    expect((await list({ subject, scope: 'all', reason: 'spam' })).total).toBe(
      0,
    );
    expect(
      (
        await list({ scope: 'all', q: w.khanh.username.slice(3, 9) })
      ).items.every((i) => i.subject?.id === subject),
    ).toBe(true);
    expect(
      (
        await get(AdminReportRoutes.caseNos)
          .query({ subject, scope: 'all' })
          .expect(200)
      ).body as AdminReportCaseNos,
    ).toEqual({ case_nos: page.items.map((i) => i.case_no) });
    await get(AdminReportRoutes.list)
      .query({ status: 'handled', scope: 'needs_admin' })
      .expect(400);
  });

  it('shows a case with its evidence, every reporter, what is true now and what the admin may do', async () => {
    const w = await world();
    const c = await w.fileMessage(
      'Bán đề thi giữa kỳ có đáp án 50k, ai cần inbox mình',
      new Date(now.getTime() - DAY - 20 * MINUTE),
    );
    await db
      .update(users)
      .set({ accountStatus: 'pending_deletion' })
      .where(eq(users.id, w.khanh.id));

    const d = await detail(c.caseNo);
    expect(d).toMatchObject({
      case_no: c.caseNo,
      status: 'open',
      overdue: true,
      place: {
        kind: 'channel',
        server_name: 'Ôn thi Giải tích 2',
        channel_name: 'hoi-dap',
      },
      reports: [
        {
          reason: 'cheating',
          reporter: { id: String(w.ha.id), username: w.ha.username },
        },
        {
          reason: 'scam',
          reporter: { id: String(w.mai.id), username: w.mai.username },
        },
      ],
      current: { kind: 'message', exists: true, edited_at: null },
      subject_account: {
        username: w.khanh.username, // still shown to an admin while pending deletion
        status: 'pending_deletion',
        suspension: null,
        history: [],
      },
      subject_membership: 'member',
      receipt: null,
      available_actions: [
        { action: 'dismiss', blocked: null },
        { action: 'delete_message', blocked: null },
        { action: 'suspend', blocked: 'pending_deletion' },
      ],
    });
    expect(
      d.evidence.kind === 'message' &&
        d.evidence.messages.map((m) => m.reported),
    ).toEqual([true]);
    // SRS 4.11: nothing of the channel beyond the snapshot and the reported message itself.
    expect(Object.keys(d).sort()).toEqual(
      [
        'admin_only_reason',
        'available_actions',
        'case_no',
        'current',
        'evidence',
        'first_reported_at',
        'handled',
        'overdue',
        'place',
        'reasons',
        'receipt',
        'report_count',
        'reports',
        'scope',
        'status',
        'subject',
        'subject_account',
        'subject_membership',
        'target_type',
      ].sort(),
    );
  });

  it('gives a handled case its receipt and counts the admin actions against the subject', async () => {
    const w = await world();
    const c = await w.fileMessage('Bán đề', new Date(now.getTime() - 3 * DAY), {
      handled: {
        status: 'actioned',
        by: admin.id,
        via: 'admin',
        at: new Date(now.getTime() - DAY),
      },
    });
    const logId = ids.next();
    await db.insert(platformAuditLogs).values({
      id: logId,
      adminId: admin.id,
      actionType: 'MESSAGE_DELETE',
      targetType: 'message',
      targetId: ids.next(),
      reportTargetId: c.id,
      details: {
        user_id: String(w.khanh.id),
        reason: 'cheating',
        message: 'Lần sau sẽ khóa.',
      },
      note: 'Tái phạm',
      createdAt: new Date(now.getTime() - DAY),
    });
    await db.insert(platformAuditLogs).values({
      id: ids.next(),
      adminId: admin.id,
      actionType: 'REPORT_DISMISS',
      targetType: 'user',
      targetId: w.khanh.id,
      details: { user_id: String(w.khanh.id) },
      createdAt: new Date(now.getTime() - DAY),
    });

    const d = await detail(c.caseNo);
    expect(d.receipt).toEqual({
      by: { kind: 'admin', id: String(admin.id), name: admin.name },
      via: 'admin',
      at: new Date(now.getTime() - DAY).toISOString(),
      actions: [{ type: 'delete_message' }],
      reason: 'cheating',
      message: 'Lần sau sẽ khóa.',
      note: 'Tái phạm',
      audit_log_id: String(logId),
    });
    expect(d.available_actions).toEqual([]);
    expect(d.subject_account?.history).toEqual([
      expect.objectContaining({
        id: String(logId),
        action: 'MESSAGE_DELETE',
        case_no: c.caseNo,
        admin: { id: String(admin.id), name: admin.name },
        message_deleted: true,
      }),
    ]);
  });

  it('lists the admins for the handler filter, disabled ones too', async () => {
    const body = (await get(AdminAccountRoutes.list).expect(200))
      .body as AdminAccountList;
    expect(body.admins).toContainEqual({
      id: String(admin.id),
      name: admin.name,
      disabled: false,
    });
  });

  it('answers only an admin session', async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/v1${AdminReportRoutes.counts}`)
      .expect(401);
    expect(res.body.code).toBe(ErrorCode.TokenInvalid);
  });
});

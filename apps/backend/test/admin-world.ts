import { randomInt, randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import {
  ADMIN_SESSION_COOKIE,
  AdminAuthRoutes,
  type ReportReason,
  type ReportTargetType,
} from '@nezfocus/shared';
import request from 'supertest';
import { SnowflakeGenerator } from '../src/common/snowflake.js';
import { DB, type Db } from '../src/db/db.module.js';
import { AdminAccountsService } from '../src/modules/admin/admin-accounts.service.js';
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
import { uniqueEmail } from './helpers.js';

export const MINUTE = 60_000;
export const DAY = 24 * 60 * MINUTE;
const PASSWORD = 'Quantri@2026';
const randomIp = () => `198.51.${randomInt(0, 256)}.${randomInt(1, 255)}`;

// A new admin account, signed in: the Cookie header value of its session.
export async function signInAdmin(app: INestApplication) {
  const email = uniqueEmail('admin');
  const name = `Hiếu ${randomUUID().slice(0, 6)}`;
  const made = await app
    .get(AdminAccountsService)
    .create({ email, displayName: name, password: PASSWORD });
  const res = await request(app.getHttpServer())
    .post(`/api/v1${AdminAuthRoutes.login}`)
    .set('X-Forwarded-For', randomIp())
    .send({ email, password: PASSWORD })
    .expect(200);
  const cookie = ([] as string[])
    .concat(res.headers['set-cookie'] ?? [])
    .find((c) => c.startsWith(`${ADMIN_SESSION_COOKIE}=`))!
    .split(';')[0]!;
  return { admin: { id: BigInt(made.id), name }, cookie };
}

export type Filed = {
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

// REQ-ADMIN-03 e2e: people, servers, messages and cases written straight into Postgres. The
// database is shared, so each test builds its own small world.
export function reportWorld(app: INestApplication, now: () => Date) {
  const db = app.get<Db>(DB);
  const ids = app.get(SnowflakeGenerator);

  const person = async (
    displayName: string,
    accountStatus = 'active',
  ): Promise<{ id: bigint; username: string }> => {
    const id = ids.next();
    const username = `w1_${randomUUID().slice(0, 8)}`;
    await db
      .insert(users)
      // Completed, so the user pages of W2 list them too.
      .values({
        id,
        username,
        displayName,
        accountStatus,
        createdAt: now(),
        accountCompletedAt: now(),
      });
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

  const join = (serverId: bigint, userId: bigint) =>
    db.insert(serverMembers).values({ serverId, userId });

  return {
    person,
    serverWith,
    join,
    dm,
    message,
    messageEvidence,
    file,
    world,
  };
}

export type ReportWorld = ReturnType<typeof reportWorld>;

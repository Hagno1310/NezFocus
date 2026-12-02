import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import {
  ErrorCode,
  InviteRoutes,
  MessageRoutes,
  Permission,
  ServerRoutes,
  SettingsRoutes,
  type InviteResponse,
  type ServerResponse,
} from '@nezfocus/shared';
import { eq } from 'drizzle-orm';
import { DB, type Db } from '../src/db/db.module.js';
import { messages } from '../src/modules/messaging/messages.schema.js';
import {
  CapturingMailer,
  completion,
  createTestApp,
  http,
  signInWithCode,
  uniqueEmail,
  uniqueUsername,
} from './helpers.js';

const byId = (id: string) => ServerRoutes.byId.replace(':id', id);
const messagesOf = (channelId: string) =>
  MessageRoutes.list.replace(':id', channelId);

async function eventually<T>(read: () => Promise<T>, ok: (v: T) => boolean) {
  for (let i = 0; i < 40; i++) {
    const v = await read();
    if (ok(v)) return v;
    await new Promise((r) => setTimeout(r, 50));
  }
  return read();
}

// REQ-STUDY-05 (P4-A2) through REST and Postgres. Needs `pnpm dev:infra`.
describe('Study Server template (e2e)', () => {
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

  const signedIn = async () => {
    const session = await signInWithCode(app, mailer, uniqueEmail());
    const auth = { type: 'bearer' as const };
    const api = http(app);
    await api
      .post('/auth/complete-account')
      .auth(session.access_token, auth)
      .send(completion(uniqueUsername()))
      .expect(200);
    return {
      userId: BigInt(session.user.id),
      post: (path: string) => api.post(path).auth(session.access_token, auth),
      get: (path: string) => api.get(path).auth(session.access_token, auth),
      patch: (path: string) => api.patch(path).auth(session.access_token, auth),
    };
  };
  type Me = Awaited<ReturnType<typeof signedIn>>;

  const createStudy = async (me: Me, name = 'Ôn thi Giải tích 2') =>
    (
      await me
        .post(ServerRoutes.create)
        .send({ name, template: 'study_server' })
        .expect(201)
    ).body as ServerResponse;

  const channel = (server: ServerResponse, name: string) =>
    server.channels.find((c) => c.name === name)!;

  const joined = async (owner: Me, server: ServerResponse) => {
    const invite = (
      await owner
        .post(
          InviteRoutes.create.replace(':id', channel(server, 'chao-mung').id),
        )
        .send({})
        .expect(201)
    ).body as InviteResponse;
    const binh = await signedIn();
    await binh
      .post(InviteRoutes.accept.replace(':code', invite.code))
      .expect(200);
    return binh;
  };

  it('AC1: 2 categories, 5 text channels with #chao-mung first and welcoming, 2 Study Rooms at 25/5, Trưởng nhóm for the Owner', async () => {
    const an = await signedIn();
    const server = await createStudy(an);

    const categories = server.channels.filter((c) => c.type === 'category');
    expect(categories.map((c) => c.name)).toEqual(['THÔNG TIN', 'PHÒNG HỌC']);
    const [info, rooms] = categories;
    const inside = (parent: string, type: string) =>
      server.channels
        .filter((c) => c.parent_id === parent && c.type === type)
        .sort((a, b) => a.position - b.position);
    expect(inside(info!.id, 'text').map((c) => c.name)).toEqual([
      'chao-mung',
      'thong-bao',
      'tai-lieu',
      'hoi-dap',
      'viec-nhom',
    ]);
    expect(server.system_channel_id).toBe(channel(server, 'chao-mung').id);
    expect(
      server.channels.filter((c) => c.task_board_enabled).map((c) => c.name),
    ).toEqual(['viec-nhom']);

    const voice = inside(rooms!.id, 'voice');
    expect(voice.map((c) => [c.name, c.focus_control])).toEqual([
      ['Phòng học im lặng', 'everyone'],
      ['Phòng thảo luận nhóm', 'everyone'],
    ]);
    for (const room of voice)
      expect(room.default_cycle_config).toMatchObject({
        focus_min: 25,
        short_break_min: 5,
      });

    const lead = server.roles.find((r) => r.name === 'Trưởng nhóm')!;
    expect(BigInt(lead.permissions)).toBe(
      Permission.MANAGE_STUDY_ROOMS |
        Permission.MANAGE_TASKS |
        Permission.MANAGE_EVENTS |
        Permission.MANAGE_MESSAGES |
        Permission.MODERATE_MEMBERS |
        Permission.KICK_MEMBERS,
    );
    expect(server.me.role_ids).toEqual([lead.id]);
  });

  it('AC2 (negative): a plain member posting in #thong-bao gets 40302; the Owner posts', async () => {
    const an = await signedIn();
    const server = await createStudy(an);
    const binh = await joined(an, server);
    const news = channel(server, 'thong-bao').id;

    const res = await binh
      .post(messagesOf(news))
      .send({ content: 'Mai nghỉ học nhé', nonce: randomUUID() })
      .expect(403);
    expect(res.body.code).toBe(ErrorCode.Forbidden);
    await an
      .post(messagesOf(news))
      .send({ content: 'Thứ 7 ôn chương 3', nonce: randomUUID() })
      .expect(201);
  });

  it('AC3: joining posts "X đã tham gia server" in #chao-mung; the newcomer sees it first and posts there', async () => {
    const an = await signedIn();
    const server = await createStudy(an);
    const binh = await joined(an, server);
    const welcome = channel(server, 'chao-mung').id;

    const rows = await eventually(
      () =>
        db
          .select()
          .from(messages)
          .where(eq(messages.channelId, BigInt(welcome))),
      (r) => r.length > 0,
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ type: 1, authorId: binh.userId });

    const seen = (await binh.get(byId(server.id)).expect(200))
      .body as ServerResponse;
    const byPosition = (a: { position: number }, b: { position: number }) =>
      a.position - b.position;
    const info = seen.channels
      .filter((c) => c.type === 'category')
      .sort(byPosition)[0]!;
    const firstText = seen.channels
      .filter((c) => c.type === 'text' && c.parent_id === info.id)
      .sort(byPosition)[0]!;
    expect(firstText.id).toBe(welcome);
    await binh
      .post(messagesOf(welcome))
      .send({ content: 'Chào cả nhóm', nonce: randomUUID() })
      .expect(201);
  });

  it('AC4: created in English, the names stay English after switching to Tiếng Việt', async () => {
    const an = await signedIn();
    await an.patch(SettingsRoutes.settings).send({ locale: 'en' }).expect(200);
    const server = await createStudy(an, 'Calculus 2 exam prep');
    const names = server.channels.map((c) => c.name);
    expect(names).toEqual(
      expect.arrayContaining([
        'INFO',
        'welcome',
        'announcements',
        'materials',
        'q-and-a',
        'group-tasks',
        'STUDY ROOMS',
        'Quiet study room',
        'Group discussion room',
      ]),
    );
    expect(names).toHaveLength(9);
    expect(server.roles.map((r) => r.name)).toEqual([
      '@everyone',
      'Group Lead',
    ]);
    expect(server.system_channel_id).toBe(channel(server, 'welcome').id);

    await an.patch(SettingsRoutes.settings).send({ locale: 'vi' }).expect(200);
    const after = (await an.get(byId(server.id)).expect(200))
      .body as ServerResponse;
    expect(after.channels.map((c) => c.name).sort()).toEqual([...names].sort());
    expect(after.roles.map((r) => r.name)).toContain('Group Lead');
  });
});

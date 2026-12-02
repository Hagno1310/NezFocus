import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import {
  ChannelRoutes,
  ErrorCode,
  MessageRoutes,
  Permission as P,
  ServerRoutes,
  TypingRoutes,
  mentionToken,
  type MessageAck,
  type MessageCreateEvent,
  type MessageResponse,
  type Ready,
  type ServerResponse,
} from '@nezfocus/shared';
import { and, eq } from 'drizzle-orm';
import { SnowflakeGenerator } from '../src/common/snowflake.js';
import { DB, type Db } from '../src/db/db.module.js';
import { readStates } from '../src/modules/messaging/messages.schema.js';
import { notifications } from '../src/modules/notifications/notifications.schema.js';
import { serverMembers } from '../src/modules/servers/servers.schema.js';
import { VoiceSeats } from '../src/modules/voice/voice-seats.js';
import {
  CapturingMailer,
  completion,
  connectGateway,
  createTestApp,
  http,
  signInWithCode,
  uniqueEmail,
  uniqueUsername,
} from './helpers.js';

const messagesOf = (channelId: string) =>
  MessageRoutes.list.replace(':id', channelId);
const ackPath = (channelId: string, messageId: string) =>
  MessageRoutes.ack.replace(':id', channelId).replace(':messageId', messageId);
const permission = (channelId: string, targetId: string) =>
  ChannelRoutes.permission
    .replace(':id', channelId)
    .replace(':targetId', targetId);

async function eventually<T>(read: () => Promise<T>, ok: (v: T) => boolean) {
  for (let i = 0; i < 40; i++) {
    const v = await read();
    if (ok(v)) return v;
    await new Promise((r) => setTimeout(r, 50));
  }
  return read();
}

// DEC-35 (P3-B7.1 #160): a voice channel's chat works like a text channel, by the voice
// channel's own permissions, in the room or not. Needs `pnpm dev:infra`.
describe('Room chat (e2e)', () => {
  let app: INestApplication;
  let mailer: CapturingMailer;
  let db: Db;

  beforeAll(async () => {
    ({ app, mailer } = await createTestApp());
    await app.listen(0);
    db = app.get(DB);
  });

  afterAll(async () => {
    await app.close();
  });

  const signedIn = async () => {
    const session = await signInWithCode(app, mailer, uniqueEmail());
    await http(app)
      .post('/auth/complete-account')
      .auth(session.access_token, { type: 'bearer' })
      .send(completion(uniqueUsername()))
      .expect(200);
    const auth = { type: 'bearer' as const };
    const api = http(app);
    const token = session.access_token;
    return {
      userId: BigInt(session.user.id),
      id: session.user.id,
      token,
      get: (path: string) => api.get(path).auth(token, auth),
      post: (path: string) => api.post(path).auth(token, auth),
      put: (path: string) => api.put(path).auth(token, auth),
      patch: (path: string) => api.patch(path).auth(token, auth),
    };
  };
  type Me = Awaited<ReturnType<typeof signedIn>>;

  // An's general server ("Phòng học im lặng" is its voice channel) with these members.
  const serverOf = async (an: Me, ...members: Me[]) => {
    const server = (
      await an
        .post(ServerRoutes.create)
        .send({ name: 'Ôn thi Giải tích 2', template: 'general' })
        .expect(201)
    ).body as ServerResponse;
    if (members.length)
      await db.insert(serverMembers).values(
        members.map((m) => ({
          serverId: BigInt(server.id),
          userId: m.userId,
        })),
      );
    const voice = server.channels.find((c) => c.type === 'voice')!;
    return { id: server.id, voice: voice.id };
  };

  // A seat as op 4 leaves it: in the room, without LiveKit.
  const sit = (me: Me, server: { id: string; voice: string }) =>
    app.get(VoiceSeats).put({
      userId: me.userId,
      channelId: BigInt(server.voice),
      serverId: BigInt(server.id),
      authSessionId: app.get(SnowflakeGenerator).next(),
      selfMute: true,
      selfVideo: false,
      joinedAt: Date.now(),
      saidAt: Date.now(),
      awayUntil: null,
    });

  const send = (me: Me, channelId: string, content: string) =>
    me.post(messagesOf(channelId)).send({ content, nonce: randomUUID() });

  const stateOf = (userId: bigint, channelId: string) =>
    db
      .select()
      .from(readStates)
      .where(
        and(
          eq(readStates.userId, userId),
          eq(readStates.channelId, BigInt(channelId)),
        ),
      )
      .then((r) => r[0]);

  it('AC1: Bình outside the room sends → An in the room gets MESSAGE_CREATE; history, typing and ack as in a text channel', async () => {
    const [an, binh] = [await signedIn(), await signedIn()];
    const server = await serverOf(an, binh);
    await sit(an, server);
    const gateway = await connectGateway(app, an.token);

    const sent = (await send(binh, server.voice, 'Ai có file đề cương không?'))
      .body as MessageResponse;
    expect(sent).toMatchObject({
      channel_id: server.voice,
      type: 'default',
      author: { id: binh.id },
    });
    const event = await gateway.next(
      'MESSAGE_CREATE',
      (d) => (d as MessageCreateEvent).id === sent.id,
    );
    expect(event.d).toMatchObject({ server_id: server.id });
    gateway.close();

    const history = (await an.get(messagesOf(server.voice)).expect(200))
      .body as MessageResponse[];
    expect(history.map((m) => m.id)).toEqual([sent.id]);
    await binh
      .post(TypingRoutes.start.replace(':id', server.voice))
      .expect(204);
    await an.post(ackPath(server.voice, sent.id)).expect(204);
    expect(await stateOf(an.userId, server.voice)).toMatchObject({
      lastReadMessageId: BigInt(sent.id),
    });
  });

  it('READY and MESSAGE_ACK carry the chat with its unread count (the chat button badge)', async () => {
    const [an, binh] = [await signedIn(), await signedIn()];
    const server = await serverOf(an, binh);
    const first = (await send(binh, server.voice, 'Nghỉ 5 phút')).body as {
      id: string;
    };
    const second = (await send(binh, server.voice, 'Có ở #tai-lieu nhé'))
      .body as { id: string };
    const gateway = await connectGateway(app, an.token);
    const ready = gateway.ready() as Ready;
    expect(ready.read_states).toContainEqual({
      channel_id: server.voice,
      server_id: server.id,
      last_read_message_id: null,
      last_message_id: second.id,
      mention_count: 0,
      unread_count: 2,
    });

    await an.post(ackPath(server.voice, first.id)).expect(204);
    const ack = await gateway.next('MESSAGE_ACK');
    expect(ack.d as MessageAck).toMatchObject({
      channel_id: server.voice,
      unread_count: 1,
    });
    gateway.close();
  });

  it('AC2 (âm): no VIEW_CHANNEL → 40401 like a text channel; no SEND_MESSAGES → 40302, typing too; no seat needed', async () => {
    const [an, binh] = [await signedIn(), await signedIn()];
    const server = await serverOf(an, binh);
    await an
      .patch(ChannelRoutes.byId.replace(':id', server.voice))
      .send({ permissions_synced: false })
      .expect(200);
    const deny = (bits: bigint) =>
      an
        .put(permission(server.voice, server.id))
        .send({ target_type: 'role', allow: '0', deny: bits.toString() })
        .expect(200);

    await deny(P.SEND_MESSAGES);
    const refused = await send(binh, server.voice, 'Mình hỏi chút');
    expect(refused.status).toBe(403);
    expect(refused.body.code).toBe(ErrorCode.Forbidden);
    expect(
      (await binh.post(TypingRoutes.start.replace(':id', server.voice))).body
        .code,
    ).toBe(ErrorCode.Forbidden);
    await binh.get(messagesOf(server.voice)).expect(200);

    await deny(P.VIEW_CHANNEL);
    for (const res of [
      await send(binh, server.voice, 'Xin chào'),
      await binh.get(messagesOf(server.voice)),
    ])
      expect(res.body.code).toBe(ErrorCode.NotFound);
  });

  it('AC3: a mention in the room chat adds to mention_count and makes an inbox item', async () => {
    const [an, binh] = [await signedIn(), await signedIn()];
    const server = await serverOf(an, binh);
    const m = (
      await send(binh, server.voice, `${mentionToken.user(an.id)} vào phòng đi`)
    ).body as MessageResponse;
    const s = await eventually(
      () => stateOf(an.userId, server.voice),
      (r) => (r?.mentionCount ?? 0) > 0,
    );
    expect(s!.mentionCount).toBe(1);
    const items = await eventually(
      () =>
        db
          .select()
          .from(notifications)
          .where(
            and(
              eq(notifications.userId, an.userId),
              eq(notifications.type, 'mention'),
            ),
          )
          .then((rows) =>
            rows.filter(
              (i) => (i.data as { message_id: string }).message_id === m.id,
            ),
          ),
      (rows) => rows.length > 0,
    );
    expect(items).toHaveLength(1);
  });
});

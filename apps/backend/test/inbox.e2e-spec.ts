import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import {
  ErrorCode,
  MemberRoutes,
  MessageRoutes,
  NotificationRoutes,
  RelationshipRoutes,
  ServerRoutes,
  mentionToken,
  type InboxItem,
  type MessageResponse,
  type NotificationPage,
  type ServerResponse,
} from '@nezfocus/shared';
import { and, eq } from 'drizzle-orm';
import { DB, type Db } from '../src/db/db.module.js';
import { readStates } from '../src/modules/messaging/messages.schema.js';
import { InboxCleanup } from '../src/modules/notifications/inbox-cleanup.js';
import { NotificationService } from '../src/modules/notifications/notification-service.js';
import { notifications } from '../src/modules/notifications/notifications.schema.js';
import { serverMembers } from '../src/modules/servers/servers.schema.js';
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

// The mention item is written by a listener after the 201: wait for it.
async function eventually<T>(read: () => Promise<T>, ok: (v: T) => boolean) {
  for (let i = 0; i < 40; i++) {
    const v = await read();
    if (ok(v)) return v;
    await new Promise((r) => setTimeout(r, 50));
  }
  return read();
}

// P4-B1.2 (#188): the inbox through Postgres, Redis and the Gateway (REQ-NOTIF-05, SRS 5.3,
// 5.4). Needs `pnpm dev:infra`.
describe('Inbox (e2e)', () => {
  let app: INestApplication;
  let mailer: CapturingMailer;
  let db: Db;
  let service: NotificationService;

  beforeAll(async () => {
    ({ app, mailer } = await createTestApp());
    await app.listen(0);
    db = app.get(DB);
    service = app.get(NotificationService);
  });

  afterAll(async () => {
    await app.close();
  });

  const signedIn = async (name = uniqueUsername()) => {
    const session = await signInWithCode(app, mailer, uniqueEmail());
    await http(app)
      .post('/auth/complete-account')
      .auth(session.access_token, { type: 'bearer' })
      .send(completion(name))
      .expect(200);
    const auth = { type: 'bearer' as const };
    const api = http(app);
    const token = session.access_token;
    return {
      userId: BigInt(session.user.id),
      id: session.user.id,
      name,
      token,
      get: (path: string) => api.get(path).auth(token, auth),
      post: (path: string) => api.post(path).auth(token, auth),
      put: (path: string) => api.put(path).auth(token, auth),
      delete: (path: string) => api.delete(path).auth(token, auth),
    };
  };
  type Me = Awaited<ReturnType<typeof signedIn>>;

  // Bình (Owner) and An in a general server; its text channel.
  const serverOf = async (owner: Me, ...members: Me[]) => {
    const server = (
      await owner
        .post(ServerRoutes.create)
        .send({ name: 'Ôn thi Giải tích 2', template: 'general' })
        .expect(201)
    ).body as ServerResponse;
    await db
      .insert(serverMembers)
      .values(
        members.map((m) => ({ serverId: BigInt(server.id), userId: m.userId })),
      );
    const text = server.channels.find((c) => c.type === 'text')!;
    return { id: server.id, text };
  };

  const say = async (who: Me, channelId: string, content: string) =>
    (
      await who
        .post(MessageRoutes.list.replace(':id', channelId))
        .send({ content, nonce: randomUUID() })
        .expect(201)
    ).body as MessageResponse;

  const inbox = async (who: Me, before?: string) =>
    (
      await who
        .get(NotificationRoutes.list)
        .query(before ? { before } : {})
        .expect(200)
    ).body as NotificationPage;

  const itemsUntil = (who: Me, n: number) =>
    eventually(
      () => inbox(who),
      (p) => p.items.length >= n,
    );

  // An mentioned by Bình in #chung.
  const mentioned = async () => {
    const [an, binh] = [await signedIn(), await signedIn()];
    const server = await serverOf(binh, an);
    return { an, binh, server };
  };

  it('AC1: a mention reaches every device ≤ 2 s, ready to show; listed newest first', async () => {
    const { an, binh, server } = await mentioned();
    const phone = await connectGateway(app, an.token);
    const tablet = await connectGateway(app, an.token);
    const sent = Date.now();
    const message = await say(
      binh,
      server.text.id,
      `${mentionToken.user(an.id)} tối nay 20:30 vào Phòng học nhé`,
    );

    for (const session of [phone, tablet]) {
      const { d, at } = await session.next('NOTIFICATION_CREATE');
      expect(at - sent).toBeLessThanOrEqual(2000);
      expect(d).toMatchObject({
        type: 'mention',
        read: false,
        data: { message_id: message.id, via: 'user' },
        actor: { id: binh.id, username: binh.name },
        server: { id: server.id, name: 'Ôn thi Giải tích 2' },
        channel: { id: server.text.id, type: 'text' },
        // Mentions read as the display name (helpers: every test user is "An Nguyễn").
        preview: {
          text: '@An Nguyễn tối nay 20:30 vào Phòng học nhé',
          images: 0,
        },
      });
      session.close();
    }
    const page = await inbox(an);
    expect(page).toMatchObject({ next_cursor: null, unread_count: 1 });
    expect(page.items.map((i) => i.data)).toEqual([
      expect.objectContaining({ message_id: message.id }),
    ]);
  });

  it('AC2: marking one item read reaches every device; AC4 (negative): not mine → 40401', async () => {
    const { an, binh, server } = await mentioned();
    await say(binh, server.text.id, `${mentionToken.user(an.id)} a`);
    const [item] = (await itemsUntil(an, 1)).items as [InboxItem];
    const other = await connectGateway(app, an.token);

    await binh
      .post(NotificationRoutes.read)
      .send({ ids: [item.id] })
      .expect(404)
      .expect((r) => expect(r.body.code).toBe(ErrorCode.NotFound));
    expect((await inbox(an)).items[0]!.read).toBe(false);

    await an
      .post(NotificationRoutes.read)
      .send({ ids: [item.id] })
      .expect(204);
    expect((await other.next('NOTIFICATION_READ')).d).toEqual({
      ids: [item.id],
    });
    expect(await inbox(an)).toMatchObject({
      items: [{ id: item.id, read: true }],
      unread_count: 0,
    });
    other.close();
  });

  it('AC3 / AC7: "Đọc hết" up to before_id; an item that came after stays unread', async () => {
    const { an, binh, server } = await mentioned();
    await say(binh, server.text.id, `${mentionToken.user(an.id)} một`);
    const [first] = (await itemsUntil(an, 1)).items as [InboxItem];
    await say(binh, server.text.id, `${mentionToken.user(an.id)} hai`);
    await itemsUntil(an, 2);
    const other = await connectGateway(app, an.token);

    await an
      .post(NotificationRoutes.read)
      .send({ all: true, before_id: first.id })
      .expect(204);

    expect((await other.next('NOTIFICATION_READ')).d).toEqual({
      all: true,
      before_id: first.id,
    });
    const page = await inbox(an);
    expect(page.items.map((i) => i.read)).toEqual([false, true]);
    expect(page.unread_count).toBe(1);
    await an
      .post(NotificationRoutes.read)
      .send({ all: true, before_id: page.items[0]!.id })
      .expect(204);
    expect((await inbox(an)).unread_count).toBe(0);
    other.close();
  });

  it('AC8: "Đọc hết" leaves the channel unread: mention_count stays 2', async () => {
    const { an, binh, server } = await mentioned();
    await say(binh, server.text.id, `${mentionToken.user(an.id)} một`);
    await say(binh, server.text.id, `${mentionToken.user(an.id)} hai`);
    const page = await itemsUntil(an, 2);

    await an
      .post(NotificationRoutes.read)
      .send({ all: true, before_id: page.items[0]!.id })
      .expect(204);

    const [state] = await db
      .select()
      .from(readStates)
      .where(
        and(
          eq(readStates.userId, an.userId),
          eq(readStates.channelId, BigInt(server.text.id)),
        ),
      );
    expect(state?.mentionCount).toBe(2);
  });

  it('AC5: reading the message in the channel reads its item on every device', async () => {
    const { an, binh, server } = await mentioned();
    const message = await say(
      binh,
      server.text.id,
      `${mentionToken.user(an.id)} a`,
    );
    const [item] = (await itemsUntil(an, 1)).items as [InboxItem];
    const phone = await connectGateway(app, an.token);

    await an
      .post(
        MessageRoutes.ack
          .replace(':id', server.text.id)
          .replace(':messageId', message.id),
      )
      .expect(204);

    expect((await phone.next('NOTIFICATION_READ')).d).toEqual({
      ids: [item.id],
    });
    expect(await inbox(an)).toMatchObject({
      items: [{ read: true }],
      unread_count: 0,
    });
    phone.close();
  });

  it('AC6: the author deletes the message → NOTIFICATION_DELETE, the item is gone', async () => {
    const { an, binh, server } = await mentioned();
    const message = await say(
      binh,
      server.text.id,
      `${mentionToken.user(an.id)} a`,
    );
    const [item] = (await itemsUntil(an, 1)).items as [InboxItem];
    const phone = await connectGateway(app, an.token);

    await binh
      .delete(
        MessageRoutes.message
          .replace(':id', server.text.id)
          .replace(':messageId', message.id),
      )
      .expect(204);

    expect((await phone.next('NOTIFICATION_DELETE')).d).toEqual({
      ids: [item.id],
    });
    expect(await inbox(an)).toMatchObject({ items: [], unread_count: 0 });
    phone.close();
  });

  it("kicked: the server's items are hidden and not counted, the moderation item stays", async () => {
    const { an, binh, server } = await mentioned();
    await say(binh, server.text.id, `${mentionToken.user(an.id)} a`);
    await itemsUntil(an, 1);

    await binh
      .delete(
        MemberRoutes.member.replace(':id', server.id).replace(':userId', an.id),
      )
      .send({ reason: 'Spam' })
      .expect(204);

    const page = await eventually(
      () => inbox(an),
      (p) => p.items.some((i) => i.type === 'moderation'),
    );
    expect(page.items.map((i) => i.type)).toEqual(['moderation']);
    expect(page.items[0]).toMatchObject({
      server: { id: server.id, name: 'Ôn thi Giải tích 2' },
      data: { action: 'kick' },
    });
    expect(page.unread_count).toBe(page.items[0]!.read ? 0 : 1);
  });

  it('a blocked sender: their items are hidden, either way', async () => {
    const [an, binh, chi] = [
      await signedIn(),
      await signedIn(),
      await signedIn(),
    ];
    await service.create(an.userId, 'friend_request', { actor_id: binh.id });
    await service.create(an.userId, 'friend_accepted', { actor_id: chi.id });
    expect((await inbox(an)).unread_count).toBe(2);

    await an
      .put(RelationshipRoutes.byUser.replace(':userId', binh.id))
      .send({ type: 'blocked' })
      .expect(200);
    await chi
      .put(RelationshipRoutes.byUser.replace(':userId', an.id))
      .send({ type: 'blocked' })
      .expect(200);

    expect(await inbox(an)).toMatchObject({ items: [], unread_count: 0 });
  });

  it('a friend request shows its note, then "accepted" once accepted', async () => {
    const [an, giang] = [await signedIn(), await signedIn()];
    await giang
      .post(RelationshipRoutes.list)
      .set('Idempotency-Key', randomUUID())
      .send({ user_id: an.id, message: 'Mình là Giang lớp K22' })
      .expect(201);
    const [request] = (await itemsUntil(an, 1)).items as [InboxItem];
    expect(request).toMatchObject({
      type: 'friend_request',
      actor: { id: giang.id },
      friend: { state: 'pending', message: 'Mình là Giang lớp K22' },
    });

    await an
      .put(RelationshipRoutes.byUser.replace(':userId', giang.id))
      .send({ type: 'friend' })
      .expect(200);

    expect((await inbox(an)).items[0]!.friend).toEqual({
      state: 'accepted',
      message: null,
    });
  });

  it('30 a page, newest first, then the rest; next_cursor null at the end', async () => {
    const [an, binh] = [await signedIn(), await signedIn()];
    for (let i = 0; i < 35; i++)
      await service.create(an.userId, 'missed_call', {
        actor_id: binh.id,
        channel_id: '1',
        call_id: String(9000 + i),
        has_video: false,
      });

    const first = await inbox(an);
    expect(first.items).toHaveLength(30);
    expect(first.unread_count).toBe(35);
    const ids = first.items.map((i) => BigInt(i.id));
    expect([...ids].sort((a, b) => (b > a ? 1 : -1))).toEqual(ids);
    const second = await inbox(an, first.next_cursor!);
    expect(second.items).toHaveLength(5);
    expect(second.next_cursor).toBeNull();
    expect(BigInt(second.items[0]!.id)).toBeLessThan(ids.at(-1)!);
  });

  it('"Lưu giữ": the daily job drops items older than 90 days', async () => {
    const [an, binh] = [await signedIn(), await signedIn()];
    const old = await service.create(an.userId, 'friend_accepted', {
      actor_id: binh.id,
    });
    await service.create(an.userId, 'friend_request', { actor_id: binh.id });
    await db
      .update(notifications)
      .set({ createdAt: new Date(Date.now() - 91 * 24 * 60 * 60 * 1000) })
      .where(eq(notifications.id, old!));

    await app.get(InboxCleanup).purge();

    expect((await inbox(an)).items.map((i) => i.type)).toEqual([
      'friend_request',
    ]);
  });
});

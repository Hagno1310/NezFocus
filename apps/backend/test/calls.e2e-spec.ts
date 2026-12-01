import type { INestApplication } from '@nestjs/common';
import {
  CallRoutes,
  DmRoutes,
  ErrorCode,
  MessageRoutes,
  RelationshipRoutes,
  VoiceRoutes,
  type Call,
  type DmChannel,
  type MessageResponse,
} from '@nezfocus/shared';
import { eq } from 'drizzle-orm';
import { DB, type Db } from '../src/db/db.module.js';
import { CallScheduler } from '../src/modules/calls/calls.service.js';
import {
  FriendshipStatus,
  friendships,
} from '../src/modules/friends/friends.schema.js';
import { notifications } from '../src/modules/notifications/notifications.schema.js';
import {
  CapturingMailer,
  completion,
  createTestApp,
  http,
  signInWithCode,
  uniqueEmail,
  uniqueUsername,
} from './helpers.js';

const path = (route: string, id: string) => route.replace(':id', id);
const settle = () => new Promise((r) => setTimeout(r, 300));

// REQ-DMVC-01 / DMVC-03 through REST and Postgres (uq_call_active_per_channel, transitions).
// The 45 / 15 / 30 s timers are unit-tested with a fake clock. Needs `pnpm dev:infra`.
describe('Calls (e2e)', () => {
  let app: INestApplication;
  let mailer: CapturingMailer;
  let db: Db;

  beforeAll(async () => {
    ({ app, mailer } = await createTestApp((b) =>
      b.overrideProvider(CallScheduler).useValue({
        ring: async () => {},
        media: async () => {},
        reconnect: async () => {},
      }),
    ));
    await app.listen(0);
    db = app.get(DB);
  });
  afterAll(() => app.close());

  const signedIn = async (name: string) => {
    const session = await signInWithCode(app, mailer, uniqueEmail());
    const token = session.access_token;
    await http(app)
      .post('/auth/complete-account')
      .auth(token, { type: 'bearer' })
      .send({ ...completion(uniqueUsername()), display_name: name })
      .expect(200);
    const auth = { type: 'bearer' as const };
    return {
      id: session.user.id,
      userId: BigInt(session.user.id),
      get: (p: string) => http(app).get(p).auth(token, auth),
      post: (p: string) => http(app).post(p).auth(token, auth),
      put: (p: string) => http(app).put(p).auth(token, auth),
    };
  };
  type Me = Awaited<ReturnType<typeof signedIn>>;

  const dmOf = async (a: Me, b: Me) => {
    const [low, high] = a.userId < b.userId ? [a, b] : [b, a];
    await db.insert(friendships).values({
      userIdLow: low.userId,
      userIdHigh: high.userId,
      status: FriendshipStatus.accepted,
      requestedBy: a.userId,
    });
    return (
      (await a.post(DmRoutes.create).send({ recipient_id: b.id }).expect(200))
        .body as DmChannel
    ).id;
  };
  const call = (me: Me, dm: string, has_video = false) =>
    me.post(path(CallRoutes.create, dm)).send({ has_video });
  const lastMessage = async (me: Me, dm: string) => {
    await settle();
    const list = (await me.get(path(MessageRoutes.list, dm)).expect(200))
      .body as MessageResponse[];
    return list[0];
  };

  it('rings, the callee answers, gets a call token, hangs up → ended message', async () => {
    const an = await signedIn('An');
    const binh = await signedIn('Bình');
    const dm = await dmOf(an, binh);
    const c = (await call(an, dm, true).expect(201)).body as Call;
    expect(c).toMatchObject({
      status: 'ringing',
      has_video: true,
      callee_id: binh.id,
    });
    // Not answered yet: no token for call:<id>.
    await an.post(VoiceRoutes.token).send({ call_id: c.id }).expect(404);
    await an.post(path(CallRoutes.accept, c.id)).expect(404); // only the callee
    const a = (await binh.post(path(CallRoutes.accept, c.id)).expect(200))
      .body as Call;
    expect(a.status).toBe('active');
    const ended = (await binh.post(path(CallRoutes.end, c.id)).expect(200))
      .body as Call;
    expect(ended).toMatchObject({ status: 'ended', end_reason: 'hangup' });
    const m = await lastMessage(an, dm);
    expect(m).toMatchObject({
      type: 'call',
      author: { id: an.id },
      system_data: { call_id: c.id, status: 'ended', has_video: true },
    });
  });

  it('DMVC-03 AC2: decline → declined message, no missed_call item', async () => {
    const an = await signedIn('An');
    const binh = await signedIn('Bình');
    const dm = await dmOf(an, binh);
    const c = (await call(an, dm).expect(201)).body as Call;
    await binh.post(path(CallRoutes.decline, c.id)).expect(200);
    expect((await lastMessage(binh, dm))?.system_data).toMatchObject({
      status: 'declined',
    });
    const items = await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, binh.userId));
    expect(items).toEqual([]);
  });

  it('DMVC-03 AC3: the caller cancels → missed + a missed_call item for the callee', async () => {
    const an = await signedIn('An');
    const binh = await signedIn('Bình');
    const dm = await dmOf(an, binh);
    const c = (await call(an, dm).expect(201)).body as Call;
    await binh.post(path(CallRoutes.end, c.id)).expect(404); // the callee declines, not ends
    const d = (await an.post(path(CallRoutes.end, c.id)).expect(200))
      .body as Call;
    expect(d).toMatchObject({
      status: 'missed',
      end_reason: 'caller_cancelled',
    });
    await settle();
    const items = await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, binh.userId));
    expect(items.map((i) => i.data)).toEqual([
      { actor_id: an.id, channel_id: dm, call_id: c.id, has_video: false },
    ]);
  });

  it('AC4: calling someone already ringing → 201 missed busy; calling each other = answer', async () => {
    const an = await signedIn('An');
    const binh = await signedIn('Bình');
    const chi = await signedIn('Chi');
    const dmAB = await dmOf(an, binh);
    const dmCB = await dmOf(chi, binh);
    const first = (await call(chi, dmCB).expect(201)).body as Call;
    const busy = (await call(an, dmAB).expect(201)).body as Call;
    expect(busy).toMatchObject({ status: 'missed', end_reason: 'busy' });
    const back = (await call(binh, dmCB).expect(200)).body as Call;
    expect(back).toMatchObject({ id: first.id, status: 'active' });
    await chi.post(VoiceRoutes.token).send({ call_id: first.id }).expect(200);
  });

  it('AC5 (âm): B blocked A → 40303', async () => {
    const an = await signedIn('An');
    const binh = await signedIn('Bình');
    const dm = await dmOf(an, binh);
    await binh
      .put(RelationshipRoutes.byUser.replace(':userId', an.id))
      .send({ type: 'blocked' })
      .expect(200);
    const res = await call(an, dm).expect(403);
    expect(res.body.code).toBe(ErrorCode.CannotMessageUser);
  });

  it('FRIEND-03: blocking during an active call ends it for both', async () => {
    const an = await signedIn('An');
    const binh = await signedIn('Bình');
    const dm = await dmOf(an, binh);
    const c = (await call(an, dm).expect(201)).body as Call;
    await binh.post(path(CallRoutes.accept, c.id)).expect(200);
    await binh
      .put(RelationshipRoutes.byUser.replace(':userId', an.id))
      .send({ type: 'blocked' })
      .expect(200);
    await an.post(path(CallRoutes.end, c.id)).expect(404); // already over
    expect((await lastMessage(binh, dm))?.system_data).toMatchObject({
      status: 'ended',
      end_reason: 'blocked',
    });
  });
});

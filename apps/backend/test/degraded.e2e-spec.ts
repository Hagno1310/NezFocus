import { Logger, type INestApplication } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import {
  ChannelRoutes,
  FocusSessionRoutes,
  GatewayOp,
  MemberRoutes,
  MessageRoutes,
  ServerRoutes,
  SoloRoutes,
  VoiceRoutes,
  type ServerResponse,
} from '@nezfocus/shared';
import { randomUUID } from 'node:crypto';
import { vi } from 'vitest';
import type { Env } from '../src/config/env.js';
import { eq } from 'drizzle-orm';
import {
  channels,
  serverMembers,
} from '../src/modules/servers/servers.schema.js';
import { DB } from '../src/db/db.module.js';
import { RoomScheduler } from '../src/modules/study/room-session.service.js';
import { LiveKitRooms, ServerApiRooms } from '../src/modules/voice/livekit.js';
import { VoiceService } from '../src/modules/voice/voice.service.js';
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

const P25 = { cycle_config: { focus_min: 25, short_break_min: 5 } };

// NFR-AVAIL-05 (#214): LiveKit is down. The real Server API adapter dials a port nobody listens
// on (as `livekit` refusing in the compose network); every other part is real.
describe('LiveKit down (e2e)', () => {
  let app: INestApplication;
  let mailer: CapturingMailer;
  const warn = vi.spyOn(Logger.prototype, 'warn');

  beforeAll(async () => {
    const dead = {
      get: (key: keyof Env) =>
        key === 'LIVEKIT_API_URL'
          ? 'http://127.0.0.1:9'
          : key === 'LIVEKIT_API_KEY'
            ? 'devkey'
            : 'dev-only-livekit-secret-0123456789abcdef',
    } as unknown as ConfigService<Env, true>;
    ({ app, mailer } = await createTestApp((b) =>
      b
        .overrideProvider(LiveKitRooms)
        .useValue(new ServerApiRooms(dead))
        .overrideProvider(RoomScheduler)
        .useValue({ tick: async () => {}, emptyCheck: async () => {} }),
    ));
    await app.listen(0);
  });

  afterAll(async () => {
    warn.mockRestore();
    await app?.close();
  });

  const signedIn = async (name: string) => {
    const session = await signInWithCode(app, mailer, uniqueEmail());
    const token = session.access_token;
    const auth = { type: 'bearer' as const };
    await http(app)
      .post('/auth/complete-account')
      .auth(token, auth)
      .send({ ...completion(uniqueUsername()), display_name: name })
      .expect(200);
    return {
      id: session.user.id,
      userId: BigInt(session.user.id),
      token,
      get: (path: string) => http(app).get(path).auth(token, auth),
      post: (path: string) => http(app).post(path).auth(token, auth),
      patch: (path: string) => http(app).patch(path).auth(token, auth),
      del: (path: string) => http(app).delete(path).auth(token, auth),
    };
  };

  it('voice token, mute, disconnect, Room Session, chat, Solo and deleting the room answer without 5xx', async () => {
    const [an, binh] = await Promise.all([signedIn('An'), signedIn('Bình')]);
    const server = (
      await an
        .post(ServerRoutes.create)
        .send({ name: 'Ôn thi Giải tích 2', template: 'general' })
        .expect(201)
    ).body as ServerResponse;
    const db = app.get(DB);
    await db
      .insert(serverMembers)
      .values({ serverId: BigInt(server.id), userId: binh.userId });
    const voice = server.channels.find((c) => c.type === 'voice')!;
    // A Phòng học, so anyone in it may start a Room Session.
    await db
      .update(channels)
      .set({ focusControl: 'everyone' })
      .where(eq(channels.id, BigInt(voice.id)));
    const text = server.channels.find((c) => c.type === 'text')!;

    // Signing needs no LiveKit: the app gets its token, then fails to dial and shows the error.
    await binh
      .post(VoiceRoutes.token)
      .send({ channel_id: voice.id })
      .expect(200);

    const gateways = await Promise.all(
      [an, binh].map((me) => connectGateway(app, me.token)),
    );
    for (const gw of gateways) {
      gw.send(GatewayOp.VOICE_STATE_UPDATE, {
        channel_id: voice.id,
        self_mute: true,
        self_video: false,
      });
      await gw.next('VOICE_STATE_UPDATE');
    }
    const voiceSvc = app.get(VoiceService);
    await vi.waitFor(async () =>
      expect(await voiceSvc.seatOf(binh.userId)).not.toBeNull(),
    );

    // Room Session: the clock is the backend's, LiveKit plays no part.
    const started = await an
      .post(FocusSessionRoutes.start.replace(':id', voice.id))
      .send(P25)
      .expect(201);
    const sessionPath = FocusSessionRoutes.byId.replace(
      ':id',
      started.body.focus_session.id as string,
    );
    await an.patch(sessionPath).send({ action: 'pause' }).expect(200);
    await an.patch(sessionPath).send({ action: 'resume' }).expect(200);

    // The Server API calls fail and are only logged.
    const binhVoice = MemberRoutes.voice
      .replace(':id', server.id)
      .replace(':userId', binh.id);
    await an.patch(binhVoice).send({ mute: true }).expect(204);
    await an.patch(binhVoice).send({ disconnect: true }).expect(204);
    expect(await voiceSvc.seatOf(binh.userId)).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/^mute /));
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/^remove /));

    await an.patch(sessionPath).send({ action: 'stop' }).expect(204);

    await binh
      .post(MessageRoutes.list.replace(':id', text.id))
      .send({ content: 'LiveKit sập rồi, nhắn ở đây nhé', nonce: randomUUID() })
      .expect(201);
    await binh.post(SoloRoutes.start).send(P25).expect(201);

    await an.del(ChannelRoutes.byId.replace(':id', voice.id)).expect(204);
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/^close voice:/));

    for (const gw of gateways) gw.close();
  }, 60_000);
});

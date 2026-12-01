import {
  CALL_RECONNECT_SECONDS,
  type Call,
  type DispatchEvent,
  type VoiceTokenResponse,
} from '@nezfocus/shared';
import { createStore, type StoreApi } from 'zustand/vanilla';
import type { VoiceClient } from '../voice/VoiceClient';
import type { CallLocal } from './callView';

export type CallPeer = { id: string; name: string; avatar: string | null };

export type CallState = {
  call: Call | null;
  peer: CallPeer | null;
  local: CallLocal;
  mic: boolean;
  speaker: boolean;
  speaking: boolean; // the peer, from LiveKit active speakers (speaking-ring)
  shown: boolean; // S-CALL-01 on screen; false = minimized (⌄ / Back / 💬)
  // Ô nổi: shown once their camera is on while minimized, until the call ends or "Ẩn ô".
  tile: 'none' | 'shown' | 'hidden';
};

export interface CallRepository {
  create(channelId: string, hasVideo: boolean): Promise<Call>; // CallRoutes.create
  accept(callId: string): Promise<Call>;
  decline(callId: string): Promise<Call>;
  end(callId: string): Promise<Call>;
}

const idle: CallState = {
  call: null,
  peer: null,
  local: { link: 'idle', camera: false, dropped: false },
  mic: true,
  speaker: false,
  speaking: false,
  shown: false,
  tile: 'none',
};

export const createCallStore = () => createStore<CallState>(() => idle);
export const callStore = createCallStore();

export const showCall = (shown: boolean) => callStore.setState({ shown });
export const showTile = () =>
  callStore.setState((s) => (s.tile === 'none' ? { tile: 'shown' } : s));
export const hideTile = () => callStore.setState({ tile: 'hidden' });

const over = (c: Call | null) =>
  !!c && c.status !== 'ringing' && c.status !== 'active';

// REQ-DMVC-01 on this device: one call at a time, its LiveKit room `call:<id>` (SRS 7.5.3).
export function createCallSession(deps: {
  repo: CallRepository;
  client: VoiceClient;
  token: (callId: string) => Promise<VoiceTokenResponse>;
  me: () => string | null;
  peerOf: (call: Call) => Promise<CallPeer | null>; // the caller of an incoming call
  onAnsweredElsewhere?: () => void; // spec 09 › Nghe máy ở máy khác cùng tài khoản
  store?: StoreApi<CallState>;
  after?: (ms: number, fn: () => void) => () => void;
}) {
  const { repo, client, token, me, peerOf } = deps;
  const store = deps.store ?? callStore;
  const after =
    deps.after ??
    ((ms, fn) => {
      const id = setTimeout(fn, ms);
      return () => clearTimeout(id);
    });
  let stopDrop: (() => void) | null = null;
  const get = () => store.getState();
  const patchLocal = (p: Partial<CallLocal>) =>
    store.setState((s) => ({ local: { ...s.local, ...p } }));

  const settle = (call: Call) => {
    const was = get().call;
    if (!was || was.id !== call.id) return;
    const { incoming, answering } = get().local;
    if (
      incoming &&
      !answering &&
      was.status === 'ringing' &&
      call.status === 'active'
    ) {
      deps.onAnsweredElsewhere?.();
      return close();
    }
    store.setState({ call });
    if (call.status === 'active' && was.status !== 'active')
      void connect(call.id);
    if (over(call)) void leave();
  };

  const connect = async (callId: string) => {
    try {
      const { url, token: jwt } = await token(callId);
      if (get().call?.id !== callId) return;
      await client.connect(url, jwt);
      await client.setSpeaker(get().speaker);
      // VC-01: a call starts with the mic on.
      await client
        .setMic(get().mic)
        .catch(() => store.setState({ mic: false }));
      if (get().local.camera) await client.setCamera(true);
      patchLocal({ link: 'connected' });
    } catch {
      // No media: the backend's 15 s check ends it as `failed` (DMVC-01 AC6).
    }
  };

  const leave = async () => {
    stopDrop?.();
    stopDrop = null;
    await client.disconnect();
  };

  client.onEvent((e) => {
    if (!get().call) return;
    if (e.type === 'speakers')
      store.setState({
        speaking: !!get().peer && e.userIds.includes(get().peer!.id),
      });
    else if (e.type === 'link') {
      patchLocal({ link: e.state === 'connecting' ? 'idle' : e.state });
      stopDrop?.();
      stopDrop = null;
      // S-CALL-01 `reconnecting`: over 30 s → end it here (call-dropped, chốt 30/11/2026).
      if (e.state === 'reconnecting')
        stopDrop = after(CALL_RECONNECT_SECONDS * 1000, () => void drop());
    } else if (e.type === 'ended' && get().call?.status === 'active')
      void drop();
  });

  const drop = async () => {
    const call = get().call;
    if (call?.status !== 'active') return;
    patchLocal({ dropped: true });
    await end();
  };

  async function end() {
    const call = get().call;
    if (!call || over(call)) return;
    try {
      settle(await repo.end(call.id));
    } catch {
      // Already over on the backend: CALL_DELETE brings the final state.
    }
  }

  function close() {
    void leave();
    store.setState(idle);
  }

  async function accept() {
    const call = get().call;
    if (!call || !get().local.incoming || call.status !== 'ringing') return;
    patchLocal({ answering: true });
    try {
      settle(await repo.accept(call.id));
    } catch {
      close(); // the caller hung up meanwhile: CALL_DELETE closes it anyway
    }
  }

  // S-CALL-02 holds one call: a second one while this phone has a call stays silent (AC4).
  async function ring(call: Call) {
    if (get().call) return;
    const peer = await peerOf(call);
    if (!peer || get().call) return;
    store.setState({
      ...idle,
      call,
      peer,
      shown: true,
      speaker: call.has_video,
      local: { ...idle.local, camera: call.has_video, incoming: true },
    });
  }

  return {
    async start(channelId: string, peer: CallPeer, hasVideo: boolean) {
      try {
        const call = await repo.create(channelId, hasVideo);
        store.setState({
          ...idle,
          call,
          peer,
          shown: true,
          speaker: hasVideo,
          local: { ...idle.local, camera: hasVideo },
        });
        if (call.status === 'active') void connect(call.id); // they were calling me (8.4.1)
        return 'started' as const;
      } catch {
        return 'failed' as const;
      }
    },
    apply(e: DispatchEvent) {
      if (e.t === 'CALL_UPDATE' || e.t === 'CALL_DELETE') settle(e.d);
      else if (
        e.t === 'CALL_CREATE' &&
        e.d.status === 'ringing' &&
        e.d.callee_id === me()
      )
        void ring(e.d);
    },
    ring,
    accept,
    // REQ-DMVC-01 AC2: "Nghe" on the call notification (app was in the background).
    async answerPushed(callId: string) {
      // The Gateway already brought it (app only in the background): answer that one.
      if (get().call?.id === callId) return accept();
      if (get().call) return;
      try {
        const call = await repo.accept(callId);
        const peer = await peerOf(call);
        if (!peer || get().call) return;
        store.setState({
          ...idle,
          call,
          peer,
          shown: true,
          speaker: call.has_video,
          local: {
            ...idle.local,
            camera: call.has_video,
            incoming: true,
            answering: true,
          },
        });
        void connect(call.id);
      } catch {
        // Already over: the DM has the missed call.
      }
    },
    async decline() {
      const call = get().call;
      if (!call) return;
      close();
      await repo.decline(call.id).catch(() => undefined);
    },
    end,
    async setMic(on: boolean) {
      store.setState({ mic: on });
      await client.setMic(on).catch(() => store.setState({ mic: false }));
    },
    async setCamera(on: boolean) {
      patchLocal({ camera: on });
      if (get().local.link !== 'idle') await client.setCamera(on);
    },
    async setSpeaker(on: boolean) {
      store.setState({ speaker: on });
      await client.setSpeaker(on);
    },
    flipCamera: () => client.flipCamera(),
    // After an end state is read (Đóng, 💬, 2 s of `ended`).
    close,
  };
}

export type CallSession = ReturnType<typeof createCallSession>;

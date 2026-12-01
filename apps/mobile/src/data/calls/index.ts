import {
  Call,
  CallRoutes,
  VoiceRoutes,
  VoiceTokenResponse,
} from '@nezfocus/shared';
import {
  createCallSession,
  type CallRepository,
} from '../../domain/calls/callSession';
import { dmStore } from '../../domain/dm/dmStore';
import { dmRepository } from '../dm';
import { dmName } from '../../features/dm/screens/DmList';
import { sessionStore } from '../../domain/session/sessionStore';
import { avatarUri } from '../../features/me/avatarUri';
import { i18n } from '../../shared/i18n';
import { showToast } from '../../shared/ui/Toast';
import { api } from '../api';
import { createLiveKitVoiceClient } from '../voice/LiveKitVoiceClient';

const post = async (path: string, body?: unknown) =>
  Call.parse(await api.request(path, { method: 'POST', body }));
const byId = (route: string, id: string) => route.replace(':id', id);

export const callRepository: CallRepository = {
  create: (channelId, hasVideo) =>
    post(byId(CallRoutes.create, channelId), { has_video: hasVideo }),
  accept: (id) => post(byId(CallRoutes.accept, id)),
  decline: (id) => post(byId(CallRoutes.decline, id)),
  end: (id) => post(byId(CallRoutes.end, id)),
};

const DMS_WAIT_MS = 10_000; // READY after a cold start; past it the DM is asked for directly
const dmsLoaded = () =>
  new Promise<void>((done) => {
    if (dmStore.getState().loaded) return done();
    const stop = dmStore.subscribe((s) => {
      if (!s.loaded) return;
      stop();
      clearTimeout(timer);
      done();
    });
    const timer = setTimeout(() => {
      stop();
      done();
    }, DMS_WAIT_MS);
  });

// Its own LiveKit client: leaving the voice room (reason `call`) must not close the call's room.
export const callLiveKit = createLiveKitVoiceClient();

export const callSession = createCallSession({
  repo: callRepository,
  client: callLiveKit,
  me: () => sessionStore.getState().user?.id ?? null,
  // The caller from the DM list; a DM not in it yet (cold start from "Nghe", a first call) is
  // asked for by user, which the call's own system message reopens anyway.
  peerOf: async (call) => {
    await dmsLoaded();
    const dm =
      dmStore.getState().byId[call.channel_id] ??
      (await dmRepository.open(call.caller_id).catch(() => null));
    if (!dm || dm.recipient.id !== call.caller_id) return null;
    return {
      id: dm.recipient.id,
      name: dmName(dm, i18n.t('dm.deleted')),
      avatar: avatarUri(dm.recipient.avatar, '256') ?? null,
    };
  },
  onAnsweredElsewhere: () =>
    showToast({ message: i18n.t('call.answeredElsewhere') }),
  token: async (callId) =>
    VoiceTokenResponse.parse(
      await api.request(VoiceRoutes.token, {
        method: 'POST',
        body: { call_id: callId },
      }),
    ),
});

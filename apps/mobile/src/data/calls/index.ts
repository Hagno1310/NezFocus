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

const callRepository: CallRepository = {
  create: (channelId, hasVideo) =>
    post(byId(CallRoutes.create, channelId), { has_video: hasVideo }),
  accept: (id) => post(byId(CallRoutes.accept, id)),
  decline: (id) => post(byId(CallRoutes.decline, id)),
  end: (id) => post(byId(CallRoutes.end, id)),
};

// Its own LiveKit client: leaving the voice room (reason `call`) must not close the call's room.
export const callLiveKit = createLiveKitVoiceClient();

export const callSession = createCallSession({
  repo: callRepository,
  client: callLiveKit,
  me: () => sessionStore.getState().user?.id ?? null,
  // ponytail: the caller from the DM list (READY); a call in a DM not loaded yet rings nothing.
  peerOf: async (call) => {
    // Opened cold from "Nghe": READY brings the DM list a moment later.
    for (let i = 0; i < 50 && !dmStore.getState().loaded; i++)
      await new Promise((r) => setTimeout(r, 200));
    const dm = dmStore.getState().byId[call.channel_id];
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

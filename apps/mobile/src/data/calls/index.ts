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
  token: async (callId) =>
    VoiceTokenResponse.parse(
      await api.request(VoiceRoutes.token, {
        method: 'POST',
        body: { call_id: callId },
      }),
    ),
});

import { useTranslation } from 'react-i18next';
import { callSession } from '../../../data/calls';
import {
  callStore,
  showCall,
  type CallPeer,
} from '../../../domain/calls/callSession';
import { showToast } from '../../../shared/ui/Toast';
import { useOnline } from '../../gateway/hooks/useOnline';
import { MediaSheet } from '../../voice/components/MediaSheet';
import { useMediaFlow } from '../../voice/hooks/useMediaFlow';

// 📞 / 🎥 / "Gọi lại" / ⋯ › Gọi thoại (S-DM-02, S-DM-04): checks, then S-CALL-01 `calling`.
// Render `sheet` where the call starts (S-MOD-05 `mic` / `mic-blocked-call` over the DM).
export function useStartCall() {
  const { t } = useTranslation();
  const online = useOnline();
  const media = useMediaFlow();
  const call = async (channelId: string, peer: CallPeer, video: boolean) => {
    if (callStore.getState().call) return showCall(true); // one call at a time
    // S-DM-02 `offline`: the buttons stay, the Toast says why.
    if (!online) return showToast({ message: t('call.offline') });
    // REQ-DMVC-01: no mic, no call; stay on the DM.
    if (!(await media.ensure('mic'))) return;
    // No camera: the call goes on by voice, camera off (S-MOD-05).
    const camera = video && (await media.ensure('camera'));
    if ((await callSession.start(channelId, peer, video)) === 'failed')
      return showToast({ message: t('call.failed') });
    if (video && !camera) await callSession.setCamera(false);
  };
  // S-CALL-02 Nghe: the same mic / camera checks; no mic keeps it ringing with the sheet up.
  const answer = async (video: boolean) => {
    if (!(await media.ensure('mic'))) return;
    const camera = video && (await media.ensure('camera'));
    await callSession.accept();
    if (video && !camera) await callSession.setCamera(false);
  };
  const sheet = (callee: string) => (
    <MediaSheet
      sheet={media.sheet}
      callee={callee}
      onContinue={() => void media.onContinue()}
      onSettings={media.onSettings}
      onLater={media.onLater}
    />
  );
  return { call, answer, sheet };
}

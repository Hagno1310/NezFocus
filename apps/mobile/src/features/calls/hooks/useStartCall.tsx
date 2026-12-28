import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Keyboard } from 'react-native';
import { callSession } from '../../../data/calls';
import {
  callStore,
  showCall,
  type CallPeer,
} from '../../../domain/calls/callSession';
import { Dialog } from '../../../shared/ui/Overlay';
import { showToast } from '../../../shared/ui/Toast';
import { useOnline } from '../../gateway/hooks/useOnline';
import { MediaSheet } from '../../voice/components/MediaSheet';
import { useMediaFlow } from '../../voice/hooks/useMediaFlow';
import { voiceStore } from '../../../domain/voice/voiceSession';
import { leaveRoomQuietly, useRoomLeave } from './useRoomLeave';

// 📞 / 🎥 / "Gọi lại" / ⋯ › Gọi thoại (S-DM-02, S-DM-04): checks, then S-CALL-01 `calling`.
// Render `sheet` where the call starts (S-MOD-05 `mic` / `mic-blocked-call` over the DM).
export function useStartCall() {
  const { t } = useTranslation();
  const online = useOnline();
  const media = useMediaFlow();
  // S-DM-02 `call-leave-room`: the call waiting for "Gọi và rời phòng".
  const [pending, setPending] = useState<((leave: () => void) => void) | null>(
    null,
  );
  const call = async (channelId: string, peer: CallPeer, video: boolean) => {
    Keyboard.dismiss();
    if (callStore.getState().call) return showCall(true); // one call at a time
    // S-DM-02 `offline`: the buttons stay, the Toast says why.
    if (!online) return showToast({ message: t('call.offline') });
    // Read once here: subscribing would re-render every screen with 📞 while in a room.
    if (voiceStore.getState().call?.phase === 'in') {
      const go = (leave: () => void) =>
        void place(channelId, peer, video, leave);
      return setPending(() => go);
    }
    return place(channelId, peer, video);
  };
  const place = async (
    channelId: string,
    peer: CallPeer,
    video: boolean,
    leaveRoom?: () => void,
  ) => {
    // REQ-DMVC-01: no mic, no call; stay on the DM (and in the room).
    if (!(await media.ensure('mic'))) return;
    leaveRoom?.();
    // No camera: the call goes on by voice, camera off (S-MOD-05).
    const camera = video && (await media.ensure('camera'));
    if ((await callSession.start(channelId, peer, video)) === 'failed')
      return showToast({ message: t('call.failed') });
    if (video && !camera) await callSession.setCamera(false);
  };
  // S-CALL-02 Nghe: the same mic / camera checks; no mic keeps it ringing with the sheet up.
  // In a room, "Nghe và rời phòng" leaves it first, with no Toast (AC8).
  const answer = async (video: boolean) => {
    if (!(await media.ensure('mic'))) return;
    leaveRoomQuietly();
    const camera = video && (await media.ensure('camera'));
    await callSession.accept();
    if (video && !camera) await callSession.setCamera(false);
  };
  const sheet = (callee: string) => (
    <>
      {pending && (
        <LeaveRoomDialog
          onCall={(leave) => {
            setPending(null);
            pending(leave);
          }}
          onCancel={() => setPending(null)}
        />
      )}
      <MediaSheet
        sheet={media.sheet}
        callee={callee}
        onContinue={() => void media.onContinue()}
        onSettings={media.onSettings}
        onLater={media.onLater}
      />
    </>
  );
  return { call, answer, sheet };
}

// Mounted only while asking, so the room's minutes and host are read just then.
function LeaveRoomDialog({
  onCall,
  onCancel,
}: {
  onCall: (leave: () => void) => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();
  const room = useRoomLeave();
  return (
    <Dialog
      visible={!!room}
      title={t('call.leave.callTitle', { room: room?.room ?? '' })}
      body={room?.parts.length ? sentence(room.parts.join(' · ')) : undefined}
      confirm={{
        label: t('call.leave.call'),
        onPress: () => room && onCall(room.leave),
      }}
      cancel={{ label: t('call.cancel'), onPress: onCancel }}
      onDismiss={onCancel}
    />
  );
}

const sentence = (s: string) => (s.endsWith('.') ? s : `${s}.`);

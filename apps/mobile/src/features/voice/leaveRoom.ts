import { myFocusedSeconds } from '@nezfocus/shared';
import { LogOut } from 'lucide-react-native';
import { voiceSession } from '../../data/voice';
import {
  dropSummary,
  roomSessionsStore,
} from '../../domain/study/roomSessions';
import { leftToast } from '../../domain/study/roomView';
import type { VoiceTarget } from '../../domain/voice/voiceSession';
import { leftRoom, openVoice, voiceView } from '../../domain/voice/voiceView';
import { i18n } from '../../shared/i18n';
import { showToast } from '../../shared/ui/Toast';
import { minutesText } from '../study/format';

const TOAST_NAME_MAX = 24; // S-ROOM-05 › Rời phòng: the room name in a Toast

// By code point, so an emoji is never cut in half.
export const shortName = (name: string) => {
  const chars = Array.from(name);
  return chars.length > TOAST_NAME_MAX
    ? `${chars.slice(0, TOAST_NAME_MAX).join('')}…`
    : name;
};

// S-ROOM-05 › Rời phòng: back to the channel before, with my minutes if I took part
// ("Đã rời {phòng} · {31} phút đã được tính · Vào lại"); "Vào lại" = the same room, mic off.
// `quiet`: left to answer / make a call — the call sheet already said it, no Toast (spec 03).
export function leaveRoom(
  target: VoiceTarget,
  name: string,
  opts: { quiet?: boolean } = {},
) {
  const { byChannel, ended, offsetMs } = roomSessionsStore.getState();
  const f = byChannel[target.channelId];
  const seconds = f?.me
    ? myFocusedSeconds(f, offsetMs, Date.now())
    : (ended[target.channelId]?.focused_seconds ?? null);
  const left = leftToast(seconds);
  const short = shortName(name);
  void voiceSession.leave();
  leftRoom();
  dropSummary(target.channelId);
  if (opts.quiet) return;
  // Frames S-ROOM-EDGE `left-room-toast`, `left-voice-toast`: icon `log-out`.
  showToast({
    icon: LogOut,
    message:
      left.key === 'leftMinutes'
        ? i18n.t('room.leftMinutes', {
            name: short,
            time: minutesText(i18n.t, left.minutes),
          })
        : left.key === 'leftNone'
          ? i18n.t('room.leftNone', { name: short })
          : i18n.t('voice.left', { name: short }),
    // On the room screen its own "Vào phòng" is right there; only the chat needs "Vào lại".
    action: voiceView.getState().chat
      ? {
          label: i18n.t('voice.rejoin'),
          onPress: () => {
            openVoice(target);
            void voiceSession.join(target);
          },
        }
      : undefined,
  });
}

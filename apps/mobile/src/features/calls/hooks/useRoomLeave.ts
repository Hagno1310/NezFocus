import { hasPermission, myFocusedSeconds, Permission } from '@nezfocus/shared';
import { useTranslation } from 'react-i18next';
import { useStore } from 'zustand';
import { leaveParts } from '../../../domain/calls/callLeave';
import { homeStore } from '../../../domain/servers/homeStore';
import { sessionStore } from '../../../domain/session/sessionStore';
import { roomSessionsStore } from '../../../domain/study/roomSessions';
import { successorOf } from '../../../domain/study/roomView';
import { voiceStore } from '../../../domain/voice/voiceSession';
import { useVoiceRoom } from '../../voice/hooks/useVoiceRoom';
import { useNow } from '../../study/hooks/useSolo';
import { leaveRoom } from '../../voice/leaveRoom';
import { minutesText } from '../../study/format';

// Whether I sit in a room, as a stable boolean: voiceStore changes every 200 ms in a room.
export const useInRoom = () =>
  useStore(voiceStore, (s) => s.call?.phase === 'in');

// "Nghe và rời phòng": leave the room I sit in, read once at the tap.
export function leaveRoomQuietly() {
  const call = voiceStore.getState().call;
  if (call?.phase !== 'in') return;
  const name =
    homeStore
      .getState()
      .channels[call.serverId]?.find((c) => c.id === call.channelId)?.name ??
    '';
  leaveRoom({ serverId: call.serverId, channelId: call.channelId }, name, {
    quiet: true,
  });
}

// REQ-DMVC-01 AC8: the room I sit in, what a call takes from it, and leaving it quietly.
// null outside a room (Solo keeps running: a call does not touch it).
export function useRoomLeave() {
  const { t } = useTranslation();
  // Ids only: the call object is replaced on every speaking update.
  const serverId = useStore(voiceStore, (s) =>
    s.call?.phase === 'in' ? s.call.serverId : null,
  );
  const channelId = useStore(voiceStore, (s) =>
    s.call?.phase === 'in' ? s.call.channelId : null,
  );
  const target = serverId && channelId ? { serverId, channelId } : null;
  const channel = useStore(homeStore, (s) =>
    target
      ? s.channels[target.serverId]?.find((c) => c.id === target.channelId)
      : undefined,
  );
  const session = useStore(roomSessionsStore, (s) =>
    target ? (s.byChannel[target.channelId] ?? null) : null,
  );
  const offsetMs = useStore(roomSessionsStore, (s) => s.offsetMs);
  const meId = useStore(sessionStore, (s) => s.user?.id ?? '');
  const now = useNow(target && session ? 1000 : null);
  const room = useVoiceRoom(target?.serverId ?? '', target?.channelId ?? '');
  if (!target || !channel) return null;

  const seconds = session
    ? myFocusedSeconds(session, offsetMs, now.getTime())
    : null;
  const minutes = seconds === null ? null : Math.floor(seconds / 60);
  const host =
    session && session.host_id === meId
      ? {
          successor: (() => {
            const id = successorOf(
              room.seats,
              meId,
              channel.focus_control,
              (u) =>
                hasPermission(room.permsOf(u), Permission.MANAGE_STUDY_ROOMS),
            );
            return id ? room.nameOf(id) : null;
          })(),
        }
      : null;
  const parts = leaveParts({ minutes, host }).map((p) =>
    p.key === 'call.leave.kept'
      ? t(p.key, { time: minutesText(t, p.minutes) })
      : p.key === 'call.leave.successor'
        ? t(p.key, { name: p.name })
        : t(p.key),
  );
  return {
    room: channel.name,
    parts,
    leave: () => leaveRoom(target, channel.name, { quiet: true }),
  };
}

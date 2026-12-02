import { useFocusEffect } from '@react-navigation/native';
import { Lock, MessageSquare, Timer } from 'lucide-react-native';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { BackHandler } from 'react-native';
import { useStore } from 'zustand';
import { untilText } from '../../../domain/servers/members';
import { homeStore } from '../../../domain/servers/homeStore';
import type { VoiceTarget } from '../../../domain/voice/voiceSession';
import { closeRoomChat } from '../../../domain/voice/voiceView';
import { ChannelHeader, ChannelStart } from '../../../shared/ui/Chat';
import { chatCover } from '../../chat/hooks/useReadTracking';
import { ChatView } from '../../chat/components/ChatView';
import { useCanSend } from '../../chat/hooks/useCanSend';
import { useChatClock } from '../../chat/hooks/useChatClock';
import { ConnectionBanner } from '../../gateway/components/ConnectionBanner';
import { channelIcon } from '../../servers/components/ChannelRow';
import { useMyTimeout } from '../../servers/hooks/useMyTimeout';
import { TypingLine } from '../../typing/components/TypingLine';

// S-HOME-08 (DEC-35): the voice channel's own chat, Hiếu's ChatView with the `room-chat` header.
// A Home root over the room screen; ‹ and Back go back to it (Chốt khi làm code #8).
export function RoomChatScreen({
  serverId,
  channelId,
  onOpenRight,
}: VoiceTarget & { onOpenRight: () => void }) {
  const { t } = useTranslation();
  const channel = useStore(homeStore, (s) =>
    s.channels[serverId]?.find((c) => c.id === channelId),
  );
  const canSend = useCanSend(serverId, channelId);
  const timeout = useMyTimeout(serverId);
  const { now, timeZone } = useChatClock();
  // A drawer open over the chat closes first (spec 02 › Nút Back hệ thống).
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        if (chatCover.getState().covered) return false;
        closeRoomChat();
        return true;
      });
      return () => sub.remove();
    }, []),
  );
  if (!channel) return null;
  const name = channel.name;
  return (
    <ChatView
      key={channelId}
      channelId={channelId}
      serverId={serverId}
      channelName={name}
      placeholder={t('roomChat.placeholder', { name })}
      header={
        <ChannelHeader
          icon={channelIcon(channel)}
          title={name}
          subtitle={t('roomChat.subtitle')}
          onBack={closeRoomChat}
          onMembers={onOpenRight}
        />
      }
      belowHeader={<ConnectionBanner />}
      aboveComposer={<TypingLine channelId={channelId} />}
      start={
        // S-HOME-08 `empty`.
        <ChannelStart
          name={name}
          icon={MessageSquare}
          title={t('roomChat.emptyTitle', { name })}
          body={t('roomChat.emptyBody')}
        />
      }
      // As S-HOME-01: `timed-out` before `forbidden` (no SEND_MESSAGES in the voice channel).
      disabled={
        timeout
          ? {
              icon: Timer,
              text: t('chat.timedOut', {
                until: untilText(timeout, now, timeZone),
              }),
            }
          : canSend
            ? undefined
            : { icon: Lock, text: t('chat.forbidden') }
      }
    />
  );
}

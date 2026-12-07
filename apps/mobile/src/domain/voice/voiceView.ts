import { createStore } from 'zustand/vanilla';
import { selectServer } from '../servers/homeStore';
import type { VoiceTarget } from './voiceSession';

// S-ROOM-01 on screen: a Home root like a channel (CR-15), over the channel it was opened from,
// so leaving the room goes back to that channel. Opening a text channel or a DM closes it.
// `intent`: a "Vào" or "Rời phòng" pressed elsewhere (tab Học, MiniPlayer) that the room screen
// carries out with its own questions (S-ROOM-06, S-ROOM-05 `host-leave`).
// `visible`: the channel whose room screen is focused now (not under another tab).
// `chat`: the room's chat (S-HOME-08, DEC-35) shows in place of the room screen; Back → the room.
// `backToChat`: the Host's "Rời phòng" question was asked from the chat, so it ends there.
export const voiceView = createStore<{
  open: VoiceTarget | null;
  intent: 'join' | 'leave' | null;
  visible: string | null;
  chat: boolean;
  backToChat: boolean;
}>(() => ({
  open: null,
  intent: null,
  visible: null,
  chat: false,
  backToChat: false,
}));

// Every way into a room opens the preview (`not-joined`), never the room itself (VC-01).
export function openVoice(target: VoiceTarget) {
  selectServer(target.serverId);
  voiceView.setState({
    open: target,
    intent: null,
    chat: false,
    backToChat: false,
  });
}

export function enterRoom(target: VoiceTarget) {
  selectServer(target.serverId);
  voiceView.setState({
    open: target,
    intent: 'join',
    chat: false,
    backToChat: false,
  });
}

export function askLeaveRoom(target: VoiceTarget) {
  selectServer(target.serverId);
  const { chat, open } = voiceView.getState();
  voiceView.setState({
    open: target,
    intent: 'leave',
    chat: false,
    backToChat: chat && open?.channelId === target.channelId,
  });
}

// 💬 on the room header, a mention push in the room's chat (S-HOME-08 › Mở từ).
export function openRoomChat(target: VoiceTarget) {
  selectServer(target.serverId);
  voiceView.setState({
    open: target,
    intent: null,
    chat: true,
    backToChat: false,
  });
}

export const closeRoomChat = () =>
  voiceView.setState({ chat: false, backToChat: false });

// Left the room: back to the channel before, but left from its chat the chat stays
// (S-HOME-08 › Chốt khi làm code #8, `not-in-room`).
// Leaving keeps you on the room (its preview, or its chat), like Discord.
export function leftRoom() {
  const { chat, backToChat } = voiceView.getState();
  voiceView.setState({
    chat: chat || backToChat,
    backToChat: false,
    intent: null,
  });
}

// "Ở lại" / dismiss on the room screen's question.
export function stayInRoom() {
  if (voiceView.getState().backToChat)
    voiceView.setState({ chat: true, backToChat: false });
}

export const clearVoiceIntent = () => voiceView.setState({ intent: null });

export const closeVoice = () =>
  voiceView.setState({
    open: null,
    intent: null,
    chat: false,
    backToChat: false,
  });

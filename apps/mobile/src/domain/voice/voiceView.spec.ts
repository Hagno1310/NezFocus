import { beforeEach, describe, expect, it } from 'vitest';
import {
  askLeaveRoom,
  closeRoomChat,
  closeVoice,
  enterRoom,
  leftRoom,
  openRoomChat,
  openVoice,
  stayInRoom,
  voiceView,
} from './voiceView';

const room = { serverId: 'G1', channelId: 'V1' };

// S-HOME-08: the room's chat is a Home root over the room screen (Chốt khi làm code #8).
describe('room chat in voiceView', () => {
  beforeEach(() => closeVoice());

  it('opens over the room; Back (close) shows the room again', () => {
    openRoomChat(room);
    expect(voiceView.getState()).toMatchObject({ open: room, chat: true });
    closeRoomChat();
    expect(voiceView.getState()).toMatchObject({ open: room, chat: false });
  });

  it('every way to the room screen leaves the chat, so its question runs there', () => {
    for (const go of [openVoice, enterRoom, askLeaveRoom]) {
      openRoomChat(room);
      go(room);
      expect(voiceView.getState().chat).toBe(false);
    }
  });

  it('closing the room closes its chat', () => {
    openRoomChat(room);
    closeVoice();
    expect(voiceView.getState()).toMatchObject({ open: null, chat: false });
  });

  it('left from the chat (plain or via the Host question), the chat stays: `not-in-room`', () => {
    openRoomChat(room);
    leftRoom();
    expect(voiceView.getState()).toMatchObject({ open: room, chat: true });
    askLeaveRoom(room);
    expect(voiceView.getState().chat).toBe(false);
    leftRoom();
    expect(voiceView.getState()).toMatchObject({ open: room, chat: true });
  });

  it('"Ở lại" on the Host question asked from the chat goes back to the chat', () => {
    openRoomChat(room);
    askLeaveRoom(room);
    stayInRoom();
    expect(voiceView.getState()).toMatchObject({ open: room, chat: true });
  });

  it('left from the room screen, the room closes; staying there keeps it', () => {
    askLeaveRoom(room);
    stayInRoom();
    expect(voiceView.getState()).toMatchObject({ open: room, chat: false });
    leftRoom();
    expect(voiceView.getState()).toMatchObject({ open: null, chat: false });
  });
});

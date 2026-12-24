import * as Notifications from 'expo-notifications';
import { readAcks } from '../data/messages';
import { onGatewayEvent } from '../domain/gateway/gatewayStore';
import { concernsMe } from '../domain/messages/mentions';
import { reduceUnread, totals, unreadStore } from '../domain/messages/unread';
import { homeStore, isVoiceChannel } from '../domain/servers/homeStore';
import { sessionStore } from '../domain/session/sessionStore';

// REQ-NOTIF-01: unread / mention state from READY, MESSAGE_CREATE and MESSAGE_ACK, and the
// app icon badge (mentions + unread DMs; Android launchers that support it).
// ponytail: khi cần badge trước READY (mở app khi offline): lưu vào bảng read_states cục bộ (8.7).
export function startUnreadLifecycle() {
  const stopEvents = onGatewayEvent((event) => {
    if (event.t === 'READY' || event.t === 'RESUMED') readAcks.resend();
    if (
      event.t !== 'READY' &&
      event.t !== 'MESSAGE_CREATE' &&
      event.t !== 'MESSAGE_ACK'
    )
      return;
    const myId = sessionStore.getState().user?.id ?? '';
    unreadStore.setState(
      (s) =>
        reduceUnread(
          s,
          event.t === 'READY'
            ? { t: 'READY', read_states: event.d.read_states }
            : event,
          {
            myId,
            // Roles of a server whose detail is not loaded yet count from the next READY.
            concerns: (m) =>
              m.server_id !== null &&
              concernsMe(
                m,
                myId,
                homeStore.getState().myRoleIds[m.server_id] ?? [],
              ),
            // DEC-35: the room's chat button shows a count (S-HOME-08 › Chốt khi làm code #2).
            counted: (m) =>
              m.server_id !== null && isVoiceChannel(m.server_id, m.channel_id),
          },
        ),
      true,
    );
  });

  let badge = 0;
  const stopBadge = unreadStore.subscribe((s) => {
    const n = totals(s).home;
    if (n === badge) return;
    badge = n;
    void Notifications.setBadgeCountAsync(n).catch(() => {});
  });

  const stopSession = sessionStore.subscribe((s, prev) => {
    if (s.status === prev.status) return;
    if (s.status === 'signed-out') unreadStore.setState({}, true);
    // Another account must not send the last one's acks.
    if (s.status !== 'signed-in' || prev.status === 'signed-out')
      readAcks.reset();
  });

  return () => {
    stopEvents();
    stopBadge();
    stopSession();
  };
}

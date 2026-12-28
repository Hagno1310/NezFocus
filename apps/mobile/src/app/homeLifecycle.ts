import { Hash } from 'lucide-react-native';
import { localMessages } from '../data/messages';
import { serverRepository } from '../data/servers';
import { homePrefs } from '../data/servers/homePrefs';
import { dmView } from '../domain/dm/dmStore';
import { onGatewayEvent } from '../domain/gateway/gatewayStore';
import { drafts } from '../domain/messages/drafts';
import { firstTextChannel } from '../domain/servers/createServer';
import type { HomeState } from '../domain/servers/drawer';
import {
  applyGatewayEvent,
  homeStore,
  openChannel,
  resetHome,
  selectServer,
  setServerDetail,
  setCollapsed,
} from '../domain/servers/homeStore';
import { sessionStore } from '../domain/session/sessionStore';
import { i18n } from '../shared/i18n';
import { showToast } from '../shared/ui/Toast';

// S-HOME-02: keeps homeStore in step with READY and the SERVER_* / CHANNEL_* events, fetches
// the channels of the server the drawer shows, and remembers collapsed categories.
export function startHomeLifecycle() {
  const stopEvents = onGatewayEvent((event) => {
    const was = homeStore.getState().open?.channelId;
    const removed = applyGatewayEvent(event);
    // Edge case `channel-removed`: the old channel's draft goes too.
    if (removed && was) drafts.drop(was);
    if (removed)
      showToast({
        message: i18n.t('servers.drawer.channelRemoved', { name: removed }),
        icon: Hash,
      });
  });

  const fetching = new Set<string>();
  const fetchChannels = (serverId: string) => {
    fetching.add(serverId);
    serverRepository
      .getServer(serverId)
      .then(setServerDetail)
      // Offline: the list keeps loading; the next READY (reconnect) asks again.
      .catch(() => {})
      .finally(() => fetching.delete(serverId));
  };

  // SRS 3.1: launch reopens the channel seen last. Read once per sign-in, before any default.
  let last: { serverId: string; channelId: string } | null = null;
  let restore: 'todo' | 'reading' | 'done' = 'todo';
  const readLast = async () => {
    restore = 'reading';
    last = await localMessages.lastChannel().catch(() => null);
    restore = 'done';
    const s = homeStore.getState();
    const known = last && s.servers?.some((x) => x.id === last!.serverId);
    if (known && !s.open) selectServer(last!.serverId);
    sync(homeStore.getState());
  };

  const sync = (s: HomeState, prev?: HomeState) => {
    if (s.servers?.length && restore === 'todo') void readLast();
    // The shown server, and the one of the open channel (its name heads the channel screen).
    for (const serverId of new Set([s.selectedServerId, s.open?.serverId]))
      if (serverId && !s.channels[serverId] && !fetching.has(serverId))
        fetchChannels(serverId);
    const id = s.selectedServerId;
    if (!id) return;
    if (!(id in s.collapsed)) {
      setCollapsed(id, []);
      void homePrefs
        .collapsed(id)
        .then((ids) => ids.length && setCollapsed(id, ids));
    } else if (
      prev &&
      id in prev.collapsed &&
      prev.collapsed[id] !== s.collapsed[id]
    ) {
      void homePrefs.setCollapsed(id, s.collapsed[id]!);
    }
    // Signed in with servers but nothing open yet: the last one, else the first text channel.
    // Not over a DM a link or push opened at launch (it would close it, dmLifecycle).
    const channels = s.channels[id];
    const first =
      restore === 'done' &&
      !s.open &&
      !dmView.getState().open &&
      channels &&
      (channels.find((c) => c.id === last?.channelId && c.type === 'text') ??
        firstTextChannel(channels));
    if (first) openChannel({ serverId: id, channelId: first.id });
  };
  const stopStore = homeStore.subscribe(sync);

  const stopSession = sessionStore.subscribe((s, prev) => {
    if (prev.status === 'signed-in' && s.status !== 'signed-in') {
      restore = 'todo';
      last = null;
      resetHome();
    }
  });

  return () => {
    stopEvents();
    stopStore();
    stopSession();
  };
}

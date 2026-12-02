import { useEffect } from 'react';
import { useStore } from 'zustand';
import { serverRepository } from '../../../data/servers';
import { homeStore, setServerDetail } from '../../../domain/servers/homeStore';

const fetching = new Set<string>();

const ensure = (serverId: string) => {
  const s = homeStore.getState();
  if (s.channels[serverId] || fetching.has(serverId)) return;
  if (!s.servers?.some((x) => x.id === serverId)) return;
  fetching.add(serverId);
  serverRepository
    .getServer(serverId)
    .then(setServerDetail)
    .catch(() => {}) // offline: asked again on the next screen that needs it
    .finally(() => fetching.delete(serverId));
};

// The task screens span servers the drawer never opened: their channels and roles (my
// permissions, MANAGE_TASKS) come with GET /servers/:id, as the Home tab loads them.
export function useServerChannels(serverIds: readonly string[]) {
  const ready = useStore(homeStore, (s) => s.servers !== null);
  const key = [...new Set(serverIds)].sort().join(',');
  useEffect(() => {
    if (ready) for (const id of key.split(',')) if (id) ensure(id);
  }, [key, ready]);
}

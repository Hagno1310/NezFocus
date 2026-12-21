import { SnowflakeId } from '@nezfocus/shared';
import { createStore } from 'zustand/vanilla';

// SRS 7.3.5 App Links opened while signed out (decided 22/12/2026, #193): kept on this phone
// like a pending invite (REQ-SRV-07 v1.2), opened once signed in, dropped after 24 hours.
export const PENDING_LINK_TTL_MS = 24 * 60 * 60 * 1000;

export type LinkTarget =
  | {
      route: 'ChannelLink';
      params: { serverId: string; channelId: string; messageId?: string };
    }
  | { route: 'DmLink'; params: { channelId: string; messageId?: string } }
  | { route: 'TaskLink'; params: { taskId: string } };

export type PendingLink = LinkTarget & { savedAt: string };

const id = (v: unknown) => SnowflakeId.safeParse(v).success;
const optionalId = (v: unknown) => v === undefined || id(v);

// What was written by an older build or by hand is ignored.
function parse(raw: string): PendingLink | null {
  try {
    const v = JSON.parse(raw) as Partial<PendingLink>;
    if (typeof v.savedAt !== 'string' || Number.isNaN(Date.parse(v.savedAt)))
      return null;
    const p = (v.params ?? {}) as Record<string, unknown>;
    const ok =
      v.route === 'ChannelLink'
        ? id(p.serverId) && id(p.channelId) && optionalId(p.messageId)
        : v.route === 'DmLink'
          ? id(p.channelId) && optionalId(p.messageId)
          : v.route === 'TaskLink' && id(p.taskId);
    return ok ? (v as PendingLink) : null;
  } catch {
    return null;
  }
}

export interface PendingLinkStorage {
  load(): Promise<string | null>;
  save(raw: string): Promise<void>;
  clear(): Promise<void>;
}

export function createPendingLink(
  storage: PendingLinkStorage,
  now: () => Date = () => new Date(),
) {
  const store = createStore<{ link: PendingLink | null }>(() => ({
    link: null,
  }));
  const live = (link: PendingLink | null) =>
    link &&
    now().getTime() - new Date(link.savedAt).getTime() <= PENDING_LINK_TTL_MS
      ? link
      : null;
  return {
    store,
    current: () => live(store.getState().link),
    async restore() {
      const raw = await storage.load();
      const saved = raw ? parse(raw) : null;
      if (live(saved)) store.setState({ link: saved });
      else if (raw) await storage.clear();
    },
    async keep(target: LinkTarget) {
      const saved = { ...target, savedAt: now().toISOString() } as PendingLink;
      store.setState({ link: saved });
      await storage.save(JSON.stringify(saved));
    },
    // Opened once: a second sign-in on this phone does not open it again.
    async take() {
      const link = live(store.getState().link);
      store.setState({ link: null });
      await storage.clear();
      return link;
    },
  };
}
export type PendingLinks = ReturnType<typeof createPendingLink>;

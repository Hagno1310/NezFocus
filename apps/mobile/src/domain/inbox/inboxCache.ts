import type {
  InboxItem,
  NotificationPage,
  NotificationRead,
} from '@nezfocus/shared';

// TanStack's InfiniteData of GET /users/@me/notifications; the badge is pages[0].unread_count.
export type InboxData = { pages: NotificationPage[]; pageParams: unknown[] };

// complete = false: the event names an item the app has not loaded, so the count is unsure.
export type Applied = { data: InboxData; complete: boolean };

export const inboxItems = (d: InboxData) => d.pages.flatMap((p) => p.items);

const rebuild = (
  d: InboxData,
  item: (i: InboxItem) => InboxItem | null,
  unreadDelta: number,
): InboxData => ({
  ...d,
  pages: d.pages.map((p, n) => ({
    ...p,
    items: p.items.flatMap((i) => {
      const next = item(i);
      return next ? [next] : [];
    }),
    unread_count:
      n === 0 ? Math.max(0, p.unread_count + unreadDelta) : p.unread_count,
  })),
});

// REQ-NOTIF-05 AC1: on top, the badge +1 (twice delivered: once).
export function applyCreate(d: InboxData, item: InboxItem): InboxData {
  if (!d.pages.length || inboxItems(d).some((i) => i.id === item.id)) return d;
  const [first, ...rest] = d.pages;
  return {
    ...d,
    pages: [
      {
        ...first!,
        items: [item, ...first!.items],
        unread_count: first!.unread_count + (item.read ? 0 : 1),
      },
      ...rest,
    ],
  };
}

// AC2 / AC5 {ids}; AC3 / AC7 {all, before_id}: what came after before_id stays unread.
export function applyRead(d: InboxData, read: NotificationRead): Applied {
  const items = inboxItems(d);
  if ('ids' in read) {
    const ids = new Set(read.ids);
    const hit = items.filter((i) => ids.has(i.id));
    const newlyRead = hit.filter((i) => !i.read).length;
    return {
      data: rebuild(
        d,
        (i) => (ids.has(i.id) ? { ...i, read: true } : i),
        -newlyRead,
      ),
      complete: hit.length === ids.size,
    };
  }
  const upTo = BigInt(read.before_id);
  const data = rebuild(
    d,
    (i) => (BigInt(i.id) <= upTo ? { ...i, read: true } : i),
    0,
  );
  // The newest items are always loaded, so what stays unread is all in the cache.
  const left = inboxItems(data).filter((i) => !i.read).length;
  return {
    data: {
      ...data,
      pages: data.pages.map((p, n) =>
        n === 0 ? { ...p, unread_count: left } : p,
      ),
    },
    complete: true,
  };
}

// The source is gone (NOTIFICATION_DELETE): rows go, the badge counts what is left.
export function applyDelete(d: InboxData, ids: string[]): Applied {
  const gone = new Set(ids);
  const hit = inboxItems(d).filter((i) => gone.has(i.id));
  return {
    data: rebuild(
      d,
      (i) => (gone.has(i.id) ? null : i),
      -hit.filter((i) => !i.read).length,
    ),
    complete: hit.length === gone.size,
  };
}

// Spec 06 › Luật hộp thư: a request accepted (here, or on another device via RELATIONSHIP_ADD)
// turns the row into "Bạn và {Tên} đã là bạn bè"; the note is gone with the request.
export function applyFriend(d: InboxData, userId: string): InboxData {
  const hit = (i: InboxItem) =>
    i.type === 'friend_request' &&
    i.data.actor_id === userId &&
    i.friend?.state === 'pending';
  if (!inboxItems(d).some(hit)) return d;
  return rebuild(
    d,
    (i) =>
      hit(i) ? { ...i, friend: { state: 'accepted', message: null } } : i,
    0,
  );
}

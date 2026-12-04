import {
  ErrorCode,
  type InboxItem,
  type NotificationPage,
} from '@nezfocus/shared';
import {
  useInfiniteQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query';
import { UserX } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { friendActions } from '../../../data/friends';
import { inboxRepository } from '../../../data/inbox';
import { asApiError } from '../../../domain/auth/authFlow';
import { onGatewayEvent } from '../../../domain/gateway/gatewayStore';
import {
  applyCreate,
  applyDelete,
  applyFriend,
  applyRead,
  inboxItems,
  type Applied,
  type InboxData,
} from '../../../domain/inbox/inboxCache';
import { showToast } from '../../../shared/ui/Toast';
import { useOnline } from '../../gateway/hooks/useOnline';
import {
  noteRemovalTold,
  toastRemovedWhileOffline,
} from '../../servers/removedWhileOffline';
import { personName } from '../inboxLine';
import {
  openInboxItem,
  type DropItems,
  type InboxNavigation,
} from '../openInboxItem';

export const INBOX_KEY = ['inbox'] as const;

type Data = InfiniteData<NotificationPage, string | null>;

export function useInboxQuery() {
  return useInfiniteQuery({
    queryKey: INBOX_KEY,
    queryFn: ({ pageParam }) => inboxRepository.page(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.next_cursor,
    // Kept fresh by NOTIFICATION_* and refetched on READY / RESUMED (inbox sync).
    staleTime: Infinity,
  });
}

const update = (
  qc: QueryClient,
  apply: (d: InboxData) => Applied | InboxData,
) => {
  let unsure = false;
  qc.setQueryData<Data>(INBOX_KEY, (d) => {
    if (!d) return d;
    const out = apply(d as InboxData);
    if ('complete' in out) {
      unsure = !out.complete;
      return out.data as Data;
    }
    return out as Data;
  });
  if (unsure) void qc.invalidateQueries({ queryKey: INBOX_KEY });
};

const dropFrom =
  (qc: QueryClient): DropItems =>
  (gone) =>
    update(qc, (d) =>
      applyDelete(
        d,
        inboxItems(d)
          .filter(gone)
          .map((i) => i.id),
      ),
    );

const removal = (i: InboxItem) =>
  i.type === 'moderation' &&
  (i.data.action === 'kick' || i.data.action === 'ban');

// Mounted with the tabs: the badge is there before the tab is opened (spec 06 › Chốt khi làm
// code). READY / RESUMED reload what was missed; NOTIFICATION_* edit the list in place.
export function useInboxSync(onViewRemoved: () => void) {
  const qc = useQueryClient();
  const query = useInboxQuery();
  const afterReady = useRef(false);
  useEffect(
    () =>
      onGatewayEvent((e) => {
        if (e.t === 'READY' || e.t === 'RESUMED') {
          if (e.t === 'READY') afterReady.current = true;
          if (qc.getQueryData(INBOX_KEY))
            void qc.invalidateQueries({ queryKey: INBOX_KEY });
        } else if (e.t === 'NOTIFICATION_CREATE') {
          // Kicked / banned while connected: S-HOME-EDGE `removed` said it already.
          if (removal(e.d)) void noteRemovalTold([e.d.id]);
          update(qc, (d) => applyCreate(d, e.d));
        } else if (e.t === 'NOTIFICATION_READ')
          update(qc, (d) => applyRead(d, e.d));
        else if (e.t === 'NOTIFICATION_DELETE')
          update(qc, (d) => applyDelete(d, e.d.ids));
        else if (e.t === 'RELATIONSHIP_ADD' && e.d.type === 'friend')
          update(qc, (d) => applyFriend(d, e.d.user.id));
      }),
    [qc],
  );
  // REQ-ROLE-05 AC7 `removed-while-offline`: once the list after READY is in.
  const view = useRef(onViewRemoved);
  useEffect(() => {
    view.current = onViewRemoved;
  });
  useEffect(() => {
    if (!afterReady.current || !query.data || query.isFetching) return;
    afterReady.current = false;
    const items = inboxItems(query.data as InboxData)
      .filter((i) => removal(i) && !i.read)
      .map((i) => ({ id: i.id, serverName: i.server?.name ?? '' }));
    if (items.length)
      void toastRemovedWhileOffline(items, () => view.current());
  }, [query.data, query.isFetching]);
  return query;
}

// C-03 badge of the tab: unread items; 0 or not loaded yet → none.
export function useInboxBadge(onViewRemoved: () => void) {
  const { data } = useInboxSync(onViewRemoved);
  return data?.pages[0]?.unread_count || undefined;
}

// REQ-NOTIF-05 AC2 / AC3: the dot goes at once; the server's NOTIFICATION_READ tells the rest.
// Offline: nothing is marked (CR-28 #7, the outbox is for messages only).
export function useInboxActions(nav: InboxNavigation) {
  const qc = useQueryClient();
  const online = useOnline();
  const { t } = useTranslation();
  const resync = () => void qc.invalidateQueries({ queryKey: INBOX_KEY });
  const drop = dropFrom(qc);

  const markRead = (item: InboxItem) => {
    if (item.read || !online) return;
    update(qc, (d) => applyRead(d, { ids: [item.id] }));
    inboxRepository.markRead({ ids: [item.id] }).catch(resync);
  };

  // A tap: marked first (the dot goes at once), then where the item points.
  const open = (item: InboxItem) => {
    markRead(item);
    void openInboxItem(item, nav, drop);
  };

  // AC7: up to the newest item the app has; one that arrives meanwhile stays unread.
  const readAll = () => {
    const d = qc.getQueryData<Data>(INBOX_KEY);
    const newest = d && inboxItems(d as InboxData)[0];
    if (!newest || !online) return;
    const body = { all: true as const, before_id: newest.id };
    update(qc, (x) => applyRead(x, body));
    showToast({ message: t('inbox.allRead') });
    inboxRepository.markRead(body).catch(resync);
  };

  // FRIEND-01 / 02 on the row. Cancelled meanwhile (40401) → `invite-cancelled`; accepted on
  // another device first (40908) → no error, the row turns as if accepted here.
  const answer = async (item: InboxItem, yes: boolean) => {
    if (item.type !== 'friend_request') return false;
    const userId = item.data.actor_id;
    try {
      await (yes ? friendActions.accept(userId) : friendActions.remove(userId));
    } catch (err) {
      const code = asApiError(err)?.code;
      if (yes && code === ErrorCode.AlreadyFriends) {
        // fall through: already friends
      } else if (code === ErrorCode.NotFound) {
        showToast({ icon: UserX, message: t('friends.toast.gone') });
        drop((i) => i.id === item.id);
        return false;
      } else {
        showToast({ message: t('friends.addSheet.errors.generic') });
        return false;
      }
    }
    if (yes) {
      update(qc, (d) => applyFriend(d, userId));
      markRead(item);
    } else {
      // FRIEND-02: the sender is not told; the row goes (NOTIFICATION_DELETE follows).
      drop((i) => i.id === item.id);
      showToast({
        message: t('inbox.declined', { name: personName(t, item.actor) }),
      });
    }
    return true;
  };

  return { open, readAll, answer };
}

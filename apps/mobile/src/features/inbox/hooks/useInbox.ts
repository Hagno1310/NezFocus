import type { InboxItem, NotificationPage } from '@nezfocus/shared';
import {
  useInfiniteQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { inboxRepository } from '../../../data/inbox';
import { onGatewayEvent } from '../../../domain/gateway/gatewayStore';
import {
  applyCreate,
  applyDelete,
  applyRead,
  inboxItems,
  type Applied,
  type InboxData,
} from '../../../domain/inbox/inboxCache';
import { showToast } from '../../../shared/ui/Toast';
import { useOnline } from '../../gateway/hooks/useOnline';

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

// Mounted with the tabs: the badge is there before the tab is opened (spec 06 › Chốt khi làm
// code). READY / RESUMED reload what was missed; NOTIFICATION_* edit the list in place.
export function useInboxSync() {
  const qc = useQueryClient();
  const query = useInboxQuery();
  useEffect(
    () =>
      onGatewayEvent((e) => {
        if (e.t === 'READY' || e.t === 'RESUMED') {
          if (qc.getQueryData(INBOX_KEY))
            void qc.invalidateQueries({ queryKey: INBOX_KEY });
        } else if (e.t === 'NOTIFICATION_CREATE')
          update(qc, (d) => applyCreate(d, e.d));
        else if (e.t === 'NOTIFICATION_READ')
          update(qc, (d) => applyRead(d, e.d));
        else if (e.t === 'NOTIFICATION_DELETE')
          update(qc, (d) => applyDelete(d, e.d.ids));
      }),
    [qc],
  );
  return query;
}

// C-03 badge of the tab: unread items; 0 or not loaded yet → none.
export function useInboxBadge() {
  const { data } = useInboxSync();
  return data?.pages[0]?.unread_count || undefined;
}

// REQ-NOTIF-05 AC2 / AC3: the dot goes at once; the server's NOTIFICATION_READ tells the rest.
// Offline: nothing is marked (CR-28 #7, the outbox is for messages only).
export function useInboxActions() {
  const qc = useQueryClient();
  const online = useOnline();
  const { t } = useTranslation();
  const resync = () => void qc.invalidateQueries({ queryKey: INBOX_KEY });

  const markRead = (item: InboxItem) => {
    if (item.read || !online) return;
    update(qc, (d) => applyRead(d, { ids: [item.id] }));
    inboxRepository.markRead({ ids: [item.id] }).catch(resync);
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

  return { markRead, readAll };
}

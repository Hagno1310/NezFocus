import {
  type ComponentRef,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { View } from 'react-native';
import { useStore } from 'zustand';
import { readAcks } from '../../../data/messages';
import {
  createAckBatcher,
  seenAtBottom,
} from '../../../domain/messages/ackBatcher';
import type { ChatRow } from '../../../domain/messages/chatRows';
import { lineOnScreen, type Span } from '../../../domain/messages/lineOnScreen';
import type { ChatItem } from '../../../domain/messages/messageStore';
import {
  firstUnread,
  isUnread,
  newerId,
  unreadStore,
} from '../../../domain/messages/unread';
import { markChannelRead } from './useUnread';
import { useReadTracking } from './useReadTracking';

// Chốt 22/11/2026: back to the last read, at most 100 messages (two pages).
const MAX_PAGES_BACK = 1;
const NEVER_READ = '0';
// The list's native scroll back to the bottom after rows are added takes ~250 ms.
const SETTLE_MS = 300;
// ponytail: a fixed wait for what was missed after > 30 s away (socket closed, RESUMED → catch-up);
// khi cần: một tín hiệu "đã bắt kịp" từ messageStore.
const CATCH_UP_MS = 15_000;

export type HostView = ComponentRef<typeof View>;
const spanOf = (v: HostView | null) =>
  new Promise<Span | null>((resolve) =>
    v
      ? v.measureInWindow((_x, y, _w, height) => resolve({ y, height }))
      : resolve(null),
  );

// A folded run of blocked messages is seen through its newest one.
const idOf = (r: ChatRow) =>
  r.kind === 'system'
    ? r.message.id
    : r.kind === 'blocked'
      ? r.lastId
      : r.kind === 'message' && r.item.kind === 'message'
        ? r.item.message.id
        : null;

const lastReadOf = (channelId: string) =>
  unreadStore.getState()[channelId]?.lastRead ?? null;

// Where the line was when the channel opened (null = nothing unread then).
const anchorOf = (channelId: string) => {
  const u = unreadStore.getState()[channelId];
  return isUnread(u) ? (u!.lastRead ?? NEVER_READ) : null;
};

// REQ-NOTIF-01 in an open channel: the "Tin nhắn mới" line, the `new-messages` strip, and
// acks only for what is really seen (SRS 7.3.3).
export function useChannelReading({
  channelId,
  items,
  myId,
  loading,
  synced,
  reachedStart,
  loadOlder,
  atBottom,
  lineView,
  listView,
}: {
  channelId: string;
  items: readonly ChatItem[];
  myId: string;
  loading: boolean;
  synced: boolean; // what is newer than the cache has been fetched
  reachedStart: boolean;
  loadOlder: () => Promise<void>;
  atBottom: boolean;
  // The "Tin nhắn mới" row and the box the list fills, measured on screen.
  lineView: RefObject<HostView | null>;
  listView: RefObject<HostView | null>;
}) {
  const { active, canAck } = useReadTracking();
  // 02 › Thứ tự tin: opened with unread, the list starts at the bottom and then goes to the
  // line; what showed at the bottom before the line is on screen was not read.
  const [openedUnread] = useState(() => anchorOf(channelId) !== null);
  // The line has been on screen, or (unread further back than the 100 loaded) there is none.
  const lineReached = useRef(false);
  const settled = useCallback(
    () => !openedUnread || lineReached.current,
    [openedUnread],
  );
  // The line stays where it was until the channel is left (02 › Đã đọc)…
  const [anchor, setAnchor] = useState(() => anchorOf(channelId));
  // S-HOME-01 `new-messages`: the strip shows while the line is off screen.
  const [dividerShown, setDividerShown] = useState(false);
  const markLine = useCallback((shown: boolean) => {
    if (shown) lineReached.current = true;
    setDividerShown(shown);
  }, []);
  const [dismissed, setDismissed] = useState(false);

  const sent = useMemo(
    () =>
      items.flatMap((i) =>
        i.kind === 'message'
          ? [
              {
                id: i.message.id,
                authorId: i.message.author.id,
                at: i.message.created_at,
              },
            ]
          : [],
      ),
    [items],
  );
  const newFrom = anchor === null ? null : firstUnread(sent, anchor, myId);
  // The first unread is older than what is loaded.
  const before =
    anchor !== null &&
    !reachedStart &&
    !!sent[0] &&
    newerId(sent[0].id, anchor);

  // …except back in the foreground with new unread: it moves to the first of them.
  const wasActive = useRef(active);
  const [reanchored, setReanchored] = useState(0);
  // Measured, not yet: no strip meanwhile (it would flash and shrink the list being measured).
  const [lineUnchecked, setLineUnchecked] = useState(false);
  // At the bottom since the re-anchor: rows still arriving (catch-up after RESUMED) move the line.
  const checkLine = useRef(false);
  // Scrolled away before the measure: viewability reports from here.
  if (lineUnchecked && !atBottom) setLineUnchecked(false);
  const reanchor = useCallback(() => {
    setAnchor(anchorOf(channelId));
    setDismissed(false);
    checkLine.current = true;
    setLineUnchecked(true);
    setReanchored((n) => n + 1);
  }, [channelId]);
  // Back in front with nothing unread yet: what was missed may still be on its way.
  const returnedAt = useRef<number | null>(null);
  useEffect(() => {
    const back = active && !wasActive.current;
    wasActive.current = active;
    returnedAt.current = back ? Date.now() : active ? returnedAt.current : null;
    if (back && isUnread(unreadStore.getState()[channelId])) {
      returnedAt.current = null;
      reanchor();
    }
  }, [active, channelId, reanchor]);

  const newestId = sent.at(-1)?.id ?? null;
  const unread = useStore(unreadStore, (s) => s[channelId]);
  useEffect(() => {
    const at = returnedAt.current;
    if (at === null || !isUnread(unread)) return;
    returnedAt.current = null;
    if (Date.now() - at <= CATCH_UP_MS) reanchor();
  }, [unread, newestId, reanchor]);
  // #233: at the bottom the list reports nothing as rows are added (see seenAtBottom), so the
  // line is measured after the re-anchor and each new row; once scrolled, viewability reports.
  useEffect(() => {
    if (!checkLine.current) return;
    if (!atBottom) {
      checkLine.current = false;
      return;
    }
    const id = setTimeout(() => {
      void Promise.all([
        spanOf(lineView.current),
        spanOf(listView.current),
      ]).then(([line, list]) => {
        if (!checkLine.current) return;
        if (list) markLine(!!line && lineOnScreen(line, list));
        setLineUnchecked(false);
      });
    }, SETTLE_MS);
    return () => clearTimeout(id);
    // `reanchored` / `newestId`: measure again after a re-anchor and after each new row.
  }, [reanchored, newestId, atBottom, lineView, listView, markLine]);

  // Opening with unread further back than the first page: one more page (100 in all).
  const pagesBack = useRef(0);
  const [backDone, setBackDone] = useState(false);
  useEffect(() => {
    if (loading || !before || pagesBack.current >= MAX_PAGES_BACK) return;
    pagesBack.current++;
    void loadOlder()
      .catch(() => {})
      .finally(() => setBackDone(true));
  }, [loading, before, loadOlder]);
  // Still loading back: neither a count nor "99+" yet.
  const many = before && backDone;

  const acks = useMemo(
    () =>
      createAckBatcher({
        send: readAcks.ack,
        setTimer: (fn, ms) => {
          const id = setTimeout(fn, ms);
          return () => clearTimeout(id);
        },
      }),
    [],
  );
  useEffect(() => () => acks.flush(), [acks]);

  const newestVisible = useRef<string | null>(null);
  const canAckNow = useRef(canAck);
  useEffect(() => {
    canAckNow.current = canAck;
    if (!canAck) return acks.flush();
    // Back in front / drawer closed: one ack for what is on screen.
    if (newestVisible.current && settled())
      acks.seen(channelId, newestVisible.current, lastReadOf(channelId));
  }, [canAck, settled, acks, channelId]);
  useEffect(() => {
    if (many) lineReached.current = true;
    if (many && canAckNow.current && newestVisible.current)
      acks.seen(channelId, newestVisible.current, lastReadOf(channelId));
  }, [many, acks, channelId]);

  // Unread, but nothing new to show (the message was deleted): no line will come, so the
  // channel is read as it stands.
  const nothingNew = synced && !before && newFrom === null;
  useEffect(() => {
    if (!nothingNew || !canAck || lineReached.current) return;
    lineReached.current = true;
    if (isUnread(unreadStore.getState()[channelId])) markChannelRead(channelId);
  }, [nothingNew, canAck, channelId]);

  const shown = useRef({ newestId, canAck });
  useEffect(() => {
    const id = seenAtBottom(shown.current, {
      newestId,
      canAck,
      atBottom,
      loading,
      settled: settled(),
    });
    shown.current = { newestId, canAck };
    if (id) acks.seen(channelId, id, lastReadOf(channelId));
  }, [newestId, canAck, atBottom, loading, settled, acks, channelId]);

  // Seen = ≥ 50% shown, or (taller than the list) covering all of it: SRS 7.3.3.
  const onViewable = useCallback(
    (viewableItems: { item: ChatRow }[], tracksLine: boolean) => {
      let newest: string | null = null;
      if (tracksLine)
        markLine(viewableItems.some((v) => v.item.kind === 'new'));
      for (const { item: r } of viewableItems) {
        const id = idOf(r);
        if (id && (!newest || newerId(id, newest))) newest = id;
      }
      if (tracksLine || newest) newestVisible.current = newest;
      if (newest && canAckNow.current && settled())
        acks.seen(channelId, newest, lastReadOf(channelId));
    },
    [acks, channelId, settled, markLine],
  );
  // FlatList won't accept new viewability pairs after mount, so they call through a ref.
  const viewable = useRef(onViewable);
  useLayoutEffect(() => {
    viewable.current = onViewable;
  });
  const viewPairs = useMemo(
    () => [
      {
        viewabilityConfig: { itemVisiblePercentThreshold: 50 },
        onViewableItemsChanged: ({
          viewableItems,
        }: {
          viewableItems: { item: ChatRow }[];
        }) => viewable.current(viewableItems, true),
      },
      {
        viewabilityConfig: { viewAreaCoveragePercentThreshold: 100 },
        onViewableItemsChanged: ({
          viewableItems,
        }: {
          viewableItems: { item: ChatRow }[];
        }) => viewable.current(viewableItems, false),
      },
    ],
    [],
  );

  const unreadCount = newFrom
    ? sent.filter((m) => m.authorId !== myId && !newerId(newFrom, m.id)).length
    : 0;
  const strip =
    !dismissed &&
    !dividerShown &&
    !lineUnchecked &&
    (before ? backDone : newFrom !== null)
      ? {
          many,
          count: unreadCount,
          from: sent.find((m) => m.id === newFrom)?.at ?? null,
        }
      : null;

  return {
    newFrom,
    strip,
    viewPairs,
    markRead: () => {
      setDismissed(true);
      markChannelRead(channelId);
    },
  };
}

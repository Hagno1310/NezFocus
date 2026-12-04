import type { InboxItem } from '@nezfocus/shared';
import { CloudOff, RotateCw, Settings, WifiOff } from 'lucide-react-native';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { inboxItems, type InboxData } from '../../../domain/inbox/inboxCache';
import { inboxRows, type InboxGroup } from '../../../domain/inbox/inboxRows';
import { motion, size, space, useTheme } from '../../../shared/theme';
import { Button, IconButton } from '../../../shared/ui/Button';
import {
  EmptyState,
  Skeleton,
  SystemBanner,
} from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Text } from '../../../shared/ui/Text';
import { useChatClock } from '../../chat/hooks/useChatClock';
import { useOnline } from '../../gateway/hooks/useOnline';
import { openNotificationSettings } from '../../me/hooks/useSettings';
import { useNotificationAccess } from '../../study/hooks/useSoloAlerts';
import { InboxItemRow } from '../components/InboxItemRow';
import { useInboxActions, useInboxQuery } from '../hooks/useInbox';

const SKELETON_ROWS = 6; // `loading`
const MORE_SKELETON_ROWS = 2; // next page on its way
const AT_TOP = 48; // px: closer than this counts as "at the top" for `new-arrived`
const CLOUD_OFF = 56; // `error`: icon `cloud-off` 56

const GROUP_LABEL = {
  today: 'inbox.today',
  yesterday: 'inbox.yesterday',
  earlier: 'inbox.earlier',
} as const satisfies Record<InboxGroup, string>;

const newer = (a: string, b: string) => BigInt(a) > BigInt(b);

// S-NOTI-01. Opening the tab marks nothing; a tap marks that item and opens where it points.
export function InboxScreen({
  onOpen,
  onOpenSettings,
}: {
  onOpen?: (item: InboxItem) => void;
  onOpenSettings: () => void;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { top } = useSafeAreaInsets();
  const online = useOnline();
  const access = useNotificationAccess()?.access;
  const { now, timeZone } = useChatClock();
  const query = useInboxQuery();
  const { markRead, readAll } = useInboxActions();
  const [refreshing, setRefreshing] = useState(false);
  const list = useRef<FlatList>(null);
  const scrolledDown = useRef(false);
  const [fresh, setFresh] = useState(0);

  const items = query.data ? inboxItems(query.data as InboxData) : null;
  const unread = query.data?.pages[0]?.unread_count ?? 0;

  // `new-arrived`: scrolled away from the top, the list keeps its place and a button counts
  // what came in above.
  const newest = items?.[0]?.id ?? null;
  const seenNewest = useRef(newest);
  useEffect(() => {
    const before = seenNewest.current;
    seenNewest.current = newest;
    if (!before || !newest || !items || !scrolledDown.current) return;
    const came = items.filter((i) => newer(i.id, before)).length;
    if (came) setFresh((n) => n + came);
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- runs when the newest item changes
  }, [newest]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrolledDown.current = e.nativeEvent.contentOffset.y > AT_TOP;
    if (!scrolledDown.current && fresh) setFresh(0);
  };

  const toTop = () => {
    setFresh(0);
    list.current?.scrollToOffset({ offset: 0, animated: true });
  };

  const refresh = () => {
    setRefreshing(true);
    void query.refetch().finally(() => setRefreshing(false));
  };

  const open = (item: InboxItem) => {
    markRead(item);
    onOpen?.(item);
  };

  const header = (
    <View style={[styles.header, { paddingTop: top + space[2] }]}>
      <Text variant="title-1" accessibilityRole="header" style={styles.flex}>
        {t('inbox.title')}
      </Text>
      {!!items?.length && unread > 0 && (
        <Button
          variant="text"
          label={t('inbox.readAll')}
          disabled={!online}
          onPress={readAll}
        />
      )}
      <IconButton
        icon={Settings}
        label={t('inbox.settings')}
        onPress={onOpenSettings}
      />
    </View>
  );

  const banners = !online ? (
    <>
      <SystemBanner kind="offline" />
      {unread > 0 && (
        <View style={styles.reason}>
          <Icon as={WifiOff} size="xs" color="text-tertiary" />
          <Text variant="label" color="text-tertiary" style={styles.flex}>
            {t('inbox.offlineRead')}
          </Text>
        </View>
      )}
    </>
  ) : access && access !== 'granted' ? (
    <SystemBanner
      kind="push-denied"
      onOpenSettings={openNotificationSettings}
    />
  ) : null;

  const screen = (body: ReactNode) => (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      {header}
      {banners}
      {body}
    </View>
  );

  if (!items && query.isError)
    return screen(
      <View style={styles.center}>
        <CloudOff
          size={CLOUD_OFF}
          color={colors['text-tertiary']}
          strokeWidth={2}
        />
        <Text variant="title-2" style={styles.centerText}>
          {t('inbox.errorTitle')}
        </Text>
        <Text color="text-secondary" style={styles.centerText}>
          {t('inbox.errorBody')}
        </Text>
        <Button
          variant="secondary"
          icon={RotateCw}
          label={t('inbox.retry')}
          loading={query.isFetching}
          onPress={() => void query.refetch()}
        />
      </View>,
    );

  if (!items) return screen(<SkeletonRows count={SKELETON_ROWS} />);

  if (!items.length)
    return screen(
      <View style={styles.center}>
        <EmptyState title={t('inbox.emptyTitle')} body={t('inbox.emptyBody')} />
      </View>,
    );

  const nowDate = new Date(now);
  const rows = inboxRows(items, nowDate, timeZone);

  return screen(
    <View style={styles.flex}>
      <Animated.FlatList
        ref={list}
        data={rows}
        keyExtractor={(r) => r.key}
        // 06 › Tương tác: the list never moves under the finger when an item comes in.
        maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
        itemLayoutAnimation={LinearTransition.duration(motion.short)}
        onScroll={onScroll}
        scrollEventThrottle={100}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            colors={[colors.primary]}
            progressBackgroundColor={colors['surface-1']}
          />
        }
        onEndReachedThreshold={0.5}
        onEndReached={() => {
          if (query.hasNextPage && !query.isFetchingNextPage)
            void query.fetchNextPage();
        }}
        ListFooterComponent={
          query.isFetchingNextPage ? (
            <SkeletonRows count={MORE_SKELETON_ROWS} />
          ) : !query.hasNextPage ? (
            <Text
              variant="label"
              color="text-tertiary"
              style={[styles.centerText, styles.end]}
            >
              {t('inbox.endOfList')}
            </Text>
          ) : undefined
        }
        renderItem={({ item: row }) =>
          row.kind === 'group' ? (
            <Text
              variant="label"
              weight="600"
              color="text-tertiary"
              accessibilityRole="header"
              style={styles.group}
            >
              {t(GROUP_LABEL[row.group])}
            </Text>
          ) : (
            // NOTIFICATION_DELETE: the row fades 200 ms, then the rest close up (still under
            // Reduce motion: Reanimated follows the system setting).
            <Animated.View exiting={FadeOut.duration(motion.short)}>
              <InboxItemRow
                item={row.item}
                time={row.time}
                now={nowDate}
                timeZone={timeZone}
                onPress={() => open(row.item)}
              />
            </Animated.View>
          )
        }
      />
      {fresh > 0 && (
        <View style={styles.fresh} pointerEvents="box-none">
          <Button
            variant="secondary"
            size="S"
            label={t('inbox.newArrived', { count: fresh })}
            onPress={toTop}
          />
        </View>
      )}
    </View>,
  );
}

// C-14 Skeleton of a C-31 row: the 40 ring + two lines.
function SkeletonRows({ count }: { count: number }) {
  return (
    <View style={styles.loading}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={styles.skeletonRow}>
          <Skeleton width={40} height={40} round />
          <View style={styles.flex}>
            <Skeleton width="70%" height={12} />
            <View style={styles.skeletonGap} />
            <Skeleton width="45%" height={10} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[3],
    paddingBottom: space[2],
    minHeight: size.header,
  },
  reason: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    paddingHorizontal: space[3],
    paddingTop: space[2],
  },
  group: {
    minHeight: size.groupTitle,
    paddingTop: space[3],
    paddingBottom: space[1],
    paddingHorizontal: space[3],
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
    paddingHorizontal: space[3],
  },
  centerText: { textAlign: 'center' },
  end: { paddingVertical: space[3], paddingHorizontal: space[3] },
  fresh: {
    position: 'absolute',
    top: space[2],
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  loading: { paddingHorizontal: space[3], gap: space[3], paddingTop: space[3] },
  skeletonRow: { flexDirection: 'row', gap: space[2] + space[1] },
  skeletonGap: { height: space[2] },
});

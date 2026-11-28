import type { ReportTargetSummary } from '@nezfocus/shared';
import { MessageSquare, User } from 'lucide-react-native';
import { useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from 'zustand';
import { gatewayStore } from '../../../domain/gateway/gatewayStore';
import type { ReportStatus } from '../../../domain/safety/serverReports';
import { size, space, typography, useTheme } from '../../../shared/theme';
import {
  EmptyState,
  Skeleton,
  SystemBanner,
} from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { ScreenHeader } from '../../../shared/ui/ScreenHeader';
import { SegmentedControl } from '../../../shared/ui/SegmentedControl';
import { Text } from '../../../shared/ui/Text';
import { useChatClock } from '../../chat/hooks/useChatClock';
import { useServerListLoaded } from '../../servers/hooks/useServerAccess';
import { useNow } from '../../study/hooks/useSolo';
import {
  serverReportsRoot,
  useRefetchOnFocus,
  useSeesReports,
  useServerReportList,
} from '../hooks/useServerReports';
import {
  countText,
  pendingSegment,
  reasonText,
  resultText,
  targetTitle,
} from '../reportText';

const TICK_MS = 60_000;

// 08 S-SET-05 list; Edge case "Rất nhiều … báo cáo": pages with 2 Skeleton rows.
export function ServerReportsScreen({
  serverId,
  tab: initialTab = 'open',
  onBack,
  onOpen,
  onLostAccess,
}: {
  serverId: string;
  tab?: ReportStatus;
  onBack: () => void;
  onOpen: (target: ReportTargetSummary, from: ReportStatus) => void;
  onLostAccess: () => void;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const offline = useStore(gatewayStore, (s) => s.banner === 'offline');
  const { timeZone } = useChatClock();
  const now = useNow(TICK_MS).getTime();
  // Actions exist only on pending targets, so a decision pops back onto `pending`.
  const [tab, setTab] = useState<ReportStatus>(initialTab);
  const open = useServerReportList(serverId, 'open');
  const handled = useServerReportList(serverId, 'handled');
  const shown = tab === 'open' ? open : handled;

  const sees = useSeesReports(serverId);
  const listLoaded = useServerListLoaded();
  const onLost = useEffectEvent(onLostAccess);
  useEffect(() => {
    if (listLoaded && !sees) onLost();
  }, [listLoaded, sees]);

  useRefetchOnFocus(serverReportsRoot(serverId));

  const count = open.openCount ?? 0;
  const q = shown.query;

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader title={t('serverReports.title')} onBack={onBack} />
      {offline && <SystemBanner kind="offline" />}
      <View style={styles.segments}>
        <SegmentedControl
          segments={[
            { key: 'open', label: pendingSegment(t, count) },
            { key: 'handled', label: t('serverReports.handled') },
          ]}
          value={tab}
          onChange={setTab}
        />
      </View>
      {q.data && shown.targets.length === 0 ? (
        tab === 'open' ? (
          <EmptyState
            title={t('serverReports.emptyTitle')}
            body={t('serverReports.emptyBody')}
          />
        ) : (
          <EmptyState title={t('serverReports.handledEmpty')} />
        )
      ) : q.isError && !q.data ? (
        <EmptyState
          title={t('serverReports.loadFailed')}
          action={{
            label: t('serverReports.retry'),
            variant: 'secondary',
            onPress: () => void q.refetch(),
          }}
        />
      ) : (
        <FlatList
          data={shown.targets}
          keyExtractor={(x) => x.id}
          contentContainerStyle={{ paddingBottom: bottom + space[3] }}
          onEndReached={() => {
            if (q.hasNextPage && !q.isFetchingNextPage) void q.fetchNextPage();
          }}
          ListEmptyComponent={<SkeletonRows count={4} />}
          ListFooterComponent={
            q.isFetchingNextPage ? <SkeletonRows count={2} /> : undefined
          }
          renderItem={({ item }) => (
            <ReportRow
              target={item}
              title={targetTitle(t, item)}
              count={countText(t, item, now, timeZone)}
              reasons={item.reasons.map((r) => reasonText(t, r)).join(' · ')}
              last={
                item.result
                  ? resultText(t, item.result, { now, timeZone })
                  : item.excerpt
                    ? item.target_type === 'message'
                      ? t('serverReports.quoted', { text: item.excerpt })
                      : item.excerpt
                    : null
              }
              handled={!!item.result}
              onPress={() => onOpen(item, tab)}
            />
          )}
        />
      )}
    </View>
  );
}

function ReportRow({
  target,
  title,
  count,
  reasons,
  last,
  handled,
  onPress,
}: {
  target: ReportTargetSummary;
  title: string;
  count: string;
  reasons: string;
  last: string | null;
  handled: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, count, reasons, last]
        .filter(Boolean)
        .join(', ')}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        pressed && { backgroundColor: colors['overlay-pressed'] },
      ]}
    >
      <View style={styles.icon}>
        <Icon
          as={target.target_type === 'user' ? User : MessageSquare}
          size="md"
          color="text-secondary"
        />
      </View>
      <View style={styles.flex}>
        {/* CR-28 #46: the count is never cut; beside the name when it fits, else its own line. */}
        <View style={styles.top}>
          <Text weight="600" numberOfLines={1} style={styles.name}>
            {title}
          </Text>
          <Text variant="label" color="text-secondary" style={styles.count}>
            {count}
          </Text>
        </View>
        <Text variant="label" weight="600" numberOfLines={1}>
          {reasons}
        </Text>
        {last && (
          <Text
            variant="label"
            color={handled ? 'text-primary' : 'text-secondary'}
            numberOfLines={handled ? undefined : 1}
          >
            {last}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

function SkeletonRows({ count }: { count: number }) {
  return (
    <View>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={styles.row}>
          <Skeleton width={size.icon.md} height={size.icon.md} />
          <View style={[styles.flex, styles.skeleton]}>
            <Skeleton width="55%" height={typography.body.fontSize} />
            <Skeleton width="35%" height={typography.label.fontSize} />
            <Skeleton width="70%" height={typography.label.fontSize} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1, minWidth: 0, gap: space[1] / 2 },
  segments: { paddingHorizontal: space[3], paddingVertical: space[2] },
  row: {
    flexDirection: 'row',
    gap: space[2] + space[1],
    paddingHorizontal: space[3],
    paddingVertical: space[2] + space[1],
  },
  // The 20 icon centred on the title's first line.
  icon: { paddingTop: (typography.body.lineHeight - size.icon.md) / 2 },
  top: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: space[2],
  },
  name: { flexShrink: 1 },
  count: { marginLeft: 'auto' },
  skeleton: { gap: space[2] },
});

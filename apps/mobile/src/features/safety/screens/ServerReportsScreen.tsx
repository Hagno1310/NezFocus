import type { ReportTargetSummary } from '@nezfocus/shared';
import { MessageSquare, User } from 'lucide-react-native';
import { useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from 'zustand';
import { gatewayStore } from '../../../domain/gateway/gatewayStore';
import {
  countText,
  pendingSegment,
  personName,
  resultText,
  type ReportStatus,
  type Translate,
} from '../../../domain/safety/serverReports';
import { space, useTheme } from '../../../shared/theme';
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

const TICK_MS = 60_000;

// "Hồ sơ của Nam" / "Tin nhắn của Khánh · #hoi-dap".
export function targetTitle(
  t: Translate,
  x: ReportTargetSummary,
  withChannel = true,
) {
  const name = personName(t, x.subject);
  if (x.target_type === 'user') return t('serverReports.profileOf', { name });
  return withChannel && x.channel?.name
    ? t('serverReports.messageIn', { name, channel: x.channel.name })
    : t('serverReports.messageOf', { name });
}

// 08 S-SET-05 `pending`, `empty`, `handled`, `handled-by-admin` (list), `offline`; Edge case
// "Rất nhiều … báo cáo" (pages, Skeleton 2 rows).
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
  const tr = t as unknown as Translate;
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const offline = useStore(gatewayStore, (s) => s.banner === 'offline');
  const { timeZone } = useChatClock();
  const now = useNow(TICK_MS).getTime();
  // Actions exist only on pending targets, so a decision pops back onto `pending` as it was.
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
            { key: 'open', label: pendingSegment(tr, count) },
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
              title={targetTitle(tr, item)}
              count={countText(tr, item, now, timeZone)}
              reasons={item.reasons
                .map((r) => t(`serverReports.reasons.${r}`))
                .join(' · ')}
              last={
                item.result
                  ? resultText(tr, item.result, { now, timeZone })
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
        {/* "2 báo cáo · từ 20:07" is never cut: beside the name when it fits, else on its own
            line at the right (bảng hỏi #25). */}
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
          <Skeleton width={20} height={20} />
          <View style={[styles.flex, styles.skeleton]}>
            <Skeleton width="55%" height={14} />
            <Skeleton width="35%" height={12} />
            <Skeleton width="70%" height={12} />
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
  icon: { paddingTop: 2 },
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

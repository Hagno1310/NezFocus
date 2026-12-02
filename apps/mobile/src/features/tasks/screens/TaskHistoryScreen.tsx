import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from 'zustand';
import { gatewayStore } from '../../../domain/gateway/gatewayStore';
import { historyDays } from '../../../domain/tasks/taskHistory';
import { space, useTheme } from '../../../shared/theme';
import { Skeleton, SystemBanner } from '../../../shared/ui/Feedback';
import { ScreenHeader } from '../../../shared/ui/ScreenHeader';
import { SectionLabel } from '../../../shared/ui/SectionLabel';
import { useChatClock } from '../../chat/hooks/useChatClock';
import { HistoryLines } from '../components/HistoryLines';
import { useTaskHistory } from '../hooks/useTaskDetail';
import { historyDayText } from '../taskText';

// S-TASK-02 `history`: every line, grouped by day, newest first; older pages as it scrolls.
export function TaskHistoryScreen({
  taskId,
  onBack,
}: {
  taskId: string;
  onBack: () => void;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const { now, timeZone } = useChatClock();
  const offline = useStore(gatewayStore, (s) => s.banner === 'offline');
  const history = useTaskHistory(taskId);
  const days = history.entries
    ? historyDays(history.entries, now, timeZone)
    : null;
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader title={t('tasks.historyTitle')} onBack={onBack} />
      {offline && <SystemBanner kind="offline" />}
      {days ? (
        <FlatList
          data={days}
          keyExtractor={(d) => d.key}
          contentContainerStyle={{ paddingBottom: space[3] + bottom }}
          onEndReached={history.hasMore ? history.loadMore : undefined}
          renderItem={({ item }) => (
            <>
              <SectionLabel style={styles.group}>
                {historyDayText(t, item.day)}
              </SectionLabel>
              <HistoryLines entries={item.entries} stamp={(e) => e.time} full />
            </>
          )}
        />
      ) : (
        <View style={styles.skeleton}>
          <Skeleton width="30%" height={12} />
          <Skeleton width="80%" height={14} />
          <Skeleton width="65%" height={14} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  group: {
    paddingTop: space[3],
    paddingBottom: space[1],
    paddingHorizontal: space[3],
  },
  skeleton: { padding: space[3], gap: space[3] },
});

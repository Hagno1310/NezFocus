import type { TaskHistoryEntry } from '@nezfocus/shared';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useStore } from 'zustand';
import { sessionStore } from '../../../domain/session/sessionStore';
import { historyLine } from '../../../domain/tasks/taskHistory';
import { space, useTheme } from '../../../shared/theme';
import { Text } from '../../../shared/ui/Text';
import { useChatClock } from '../../chat/hooks/useChatClock';
import { historyText } from '../taskText';

const DOT = 6;

// S-TASK-02 Lịch sử: a 6 dot, the line, the time on the right. `body-sm` on the `history`
// screen, `label` in the detail (frames).
export function HistoryLines<E extends TaskHistoryEntry>({
  entries,
  stamp,
  full = false,
}: {
  entries: readonly E[];
  stamp: (e: E) => string;
  full?: boolean;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const meId = useStore(sessionStore, (s) => s.user?.id ?? null);
  const { now, timeZone } = useChatClock();
  return (
    <View style={styles.list}>
      {entries.map((e) => {
        const line = historyLine(e, meId, now, timeZone);
        if (!line) return null;
        return (
          <View key={e.id} style={styles.row}>
            <View
              style={[styles.dot, { backgroundColor: colors['border-input'] }]}
            />
            <Text
              variant={full ? 'body-sm' : 'label'}
              color="text-secondary"
              style={styles.text}
            >
              {historyText(t, line)}
            </Text>
            <Text variant="label" color="text-tertiary">
              {stamp(e)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: space[2],
    paddingTop: space[1],
    paddingHorizontal: space[3],
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2 },
  text: { flex: 1 },
});

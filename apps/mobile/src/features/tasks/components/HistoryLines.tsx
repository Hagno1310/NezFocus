import type { TaskHistoryEntry } from '@nezfocus/shared';
import {
  CalendarClock,
  CalendarX,
  Circle,
  CircleCheck,
  CircleDot,
  LogOut,
  Pencil,
  Plus,
  UserMinus,
  UserPlus,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useStore } from 'zustand';
import { sessionStore } from '../../../domain/session/sessionStore';
import {
  historyLine,
  type HistoryLine,
} from '../../../domain/tasks/taskHistory';
import { radius, size, space, useTheme } from '../../../shared/theme';
import { Icon, type IconComponent } from '../../../shared/ui/Icon';
import { Text } from '../../../shared/ui/Text';
import { useChatClock } from '../../chat/hooks/useChatClock';
import { historyText } from '../taskText';

const MARK = 32;

const KIND_ICON = {
  created: Plus,
  title: Pencil,
  description: Pencil,
  'due-set': CalendarClock,
  'due-changed': CalendarClock,
  'due-cleared': CalendarX,
  added: UserPlus,
  'self-added': UserPlus,
  removed: UserMinus,
  'left-task': LogOut,
  'left-server': LogOut,
} as const satisfies Record<
  Exclude<HistoryLine['kind'], 'status'>,
  IconComponent
>;
const STATUS_ICON = { todo: Circle, doing: CircleDot, done: CircleCheck };

// S-TASK-02 Lịch sử: a timeline, newest first; the icon says what changed, the time sits below.
export function HistoryLines<E extends TaskHistoryEntry>({
  entries,
  stamp,
}: {
  entries: readonly E[];
  stamp: (e: E) => string;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const meId = useStore(sessionStore, (s) => s.user?.id ?? null);
  const { now, timeZone } = useChatClock();
  const lines = entries.flatMap((entry) => {
    const line = historyLine(entry, meId, now, timeZone);
    return line ? [{ entry, line }] : [];
  });
  return (
    <View style={styles.list}>
      {lines.map(({ entry, line }, i) => (
        <View key={entry.id} accessible style={styles.row}>
          <View style={styles.rail}>
            <View
              style={[styles.mark, { backgroundColor: colors['surface-3'] }]}
            >
              <Icon
                as={
                  line.kind === 'status'
                    ? STATUS_ICON[line.to]
                    : KIND_ICON[line.kind]
                }
                size="sm"
                color={
                  line.kind === 'status' && line.to === 'done'
                    ? 'success'
                    : 'text-secondary'
                }
              />
            </View>
            {i < lines.length - 1 && (
              <View style={[styles.link, { backgroundColor: colors.border }]} />
            )}
          </View>
          <View style={[styles.text, i < lines.length - 1 && styles.spaced]}>
            <Text variant="body-sm">{historyText(t, line)}</Text>
            <Text variant="label" color="text-tertiary">
              {stamp(entry)}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: space[1], paddingHorizontal: space[3] },
  row: { flexDirection: 'row', gap: space[2] + space[1] },
  rail: { alignItems: 'center' },
  mark: {
    width: MARK,
    height: MARK,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  link: { flex: 1, width: size.hairline * 2, marginVertical: space[1] },
  text: { flex: 1 },
  spaced: { paddingBottom: space[3] },
});

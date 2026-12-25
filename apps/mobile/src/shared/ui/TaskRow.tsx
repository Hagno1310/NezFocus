import {
  AlarmClockOff,
  Calendar,
  CalendarOff,
  Check,
  Circle,
  CircleCheck,
  CircleDot,
  EyeOff,
} from 'lucide-react-native';
import { useRef, type ComponentRef } from 'react';
import {
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type AccessibilityActionInfo,
} from 'react-native';
import { disabledOpacity, space, useTheme, type ColorToken } from '../theme';
import { Icon, type IconComponent } from './Icon';
import { AvatarStack } from './People';
import { Text } from './Text';

export type TaskRowStatus = 'todo' | 'doing' | 'done';
export type TaskRowMeta = 'due' | 'none' | 'overdue' | 'done';

const STATUS: Record<
  TaskRowStatus,
  { icon: IconComponent; color: ColorToken }
> = {
  todo: { icon: Circle, color: 'border-input' },
  doing: { icon: CircleDot, color: 'primary' },
  done: { icon: CircleCheck, color: 'success' },
};

const META_ICON: Record<TaskRowMeta, IconComponent> = {
  due: Calendar,
  none: CalendarOff,
  overdue: AlarmClockOff,
  done: Check,
};

// C-12 at 200%: avatars 28 drop under the meta line.
const STACK_SCALE = 1.5;
const MORE_GAP = 10; // "+N" sits 10 after the last avatar, never over it (C-12)

// C-12 TaskRow: status box 24 · title (2 lines) · meta line (deadline or "Xong · …") · up to 3
// avatars 20 then "+N", or "Chưa giao". `onToggle` absent: the box is not pressable (no right
// to change it); `dimmed`: offline, shown but not pressable (CR-28 #7).
export function TaskRow({
  title,
  status,
  statusLabel,
  meta,
  metaText,
  metaLabel = metaText,
  place,
  surface = 'bg',
  people,
  unassignedLabel,
  lostAccessLabel,
  onToggle,
  dimmed = false,
  onPress,
  onLongPress,
  menuLabel,
  lifted = false,
}: {
  title: string;
  status: TaskRowStatus;
  statusLabel: string; // "Đánh dấu xong" / "Mở lại", for a screen reader
  meta: TaskRowMeta;
  metaText: string;
  metaLabel?: string; // read out instead of `metaText`
  place?: string; // the server, at the end of the meta line (S-TASK-01); cut first
  surface?: 'bg' | 'surface-1'; // what the row sits on
  people: { name: string; uri?: string | null; self?: boolean }[];
  unassignedLabel: string;
  lostAccessLabel?: string; // C-12 `lost-access`
  onToggle?: () => void;
  dimmed?: boolean;
  onPress?: () => void;
  onLongPress?: (at: { top: number; left: number; width: number }) => void;
  menuLabel?: string; // the long-press menu, as a TalkBack action
  lifted?: boolean; // drawn again over the scrim (C-09 "Nhấn giữ một hàng")
}) {
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  const row = useRef<ComponentRef<typeof View>>(null);
  const below = fontScale >= STACK_SCALE;
  const look = STATUS[status];
  const metaColor = meta === 'overdue' ? 'danger' : 'text-secondary';
  const shown = people.slice(0, 3);
  const more = people.length - shown.length;
  const avatars = people.length ? (
    <View style={styles.avatars}>
      <AvatarStack
        people={shown}
        size={below ? 28 : 20}
        ring={lifted ? 'surface-1' : surface}
      />
      {more > 0 && (
        <Text
          variant="label"
          weight="600"
          color="text-secondary"
          style={styles.more}
        >
          +{more}
        </Text>
      )}
    </View>
  ) : (
    <Text variant="label" color="text-tertiary">
      {unassignedLabel}
    </Text>
  );
  const longPress =
    onLongPress &&
    (() =>
      row.current?.measureInWindow((left, top, width) =>
        onLongPress({ top, left, width }),
      ));
  const actions: AccessibilityActionInfo[] = [
    ...(onToggle && !dimmed ? [{ name: 'toggle', label: statusLabel }] : []),
    ...(onLongPress && menuLabel
      ? [{ name: 'longpress', label: menuLabel }]
      : []),
  ];
  return (
    <Pressable
      ref={row}
      accessibilityRole="button"
      accessibilityLabel={[title, metaLabel, place].filter(Boolean).join(', ')}
      accessibilityActions={actions.length ? actions : undefined}
      onAccessibilityAction={(e) =>
        e.nativeEvent.actionName === 'toggle' ? onToggle?.() : longPress?.()
      }
      onPress={onPress}
      onLongPress={longPress}
      disabled={!onPress && !onLongPress}
      style={({ pressed }) => [
        styles.row,
        lifted && { backgroundColor: colors['surface-1'] },
        pressed && !lifted && { backgroundColor: colors['surface-2'] },
      ]}
    >
      <Pressable
        accessible={false}
        disabled={!onToggle || dimmed}
        onPress={onToggle}
        // 48 around a 24 icon; the row's top padding is 10, more would reach the row above.
        hitSlop={{ top: 10, bottom: 14, left: 12, right: 12 }}
        style={[styles.box, dimmed && { opacity: disabledOpacity + 0.1 }]}
      >
        <Icon as={look.icon} size="xl" color={look.color} />
      </Pressable>
      <View style={styles.body}>
        {/* People share the title's line only, so the meta line keeps the whole width (#316). */}
        <View style={styles.titleRow}>
          <Text
            numberOfLines={2}
            color={status === 'done' ? 'text-tertiary' : 'text-primary'}
            style={[styles.title, status === 'done' && styles.struck]}
          >
            {title}
          </Text>
          {!below && avatars}
        </View>
        <View style={styles.meta}>
          <Icon as={META_ICON[meta]} size="xs" color={metaColor} />
          <Text
            variant="label"
            color={metaColor}
            numberOfLines={below ? undefined : 1}
            style={place ? styles.keep : styles.shrink}
          >
            {metaText}
          </Text>
          {place && (
            <Text
              variant="label"
              color="text-tertiary"
              numberOfLines={below ? undefined : 1}
              style={styles.shrink}
            >
              · {place}
            </Text>
          )}
        </View>
        {lostAccessLabel && (
          <View style={styles.meta}>
            <Icon as={EyeOff} size="xs" color="text-secondary" />
            <Text variant="label" color="text-secondary" style={styles.shrink}>
              {lostAccessLabel}
            </Text>
          </View>
        )}
        {below && <View style={styles.belowAvatars}>{avatars}</View>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[2] + space[1],
    paddingVertical: 10,
    paddingHorizontal: space[3],
  },
  box: { paddingTop: 0 },
  body: { flex: 1, minWidth: 0, gap: space[1] / 2 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[2] + space[1],
  },
  title: { flex: 1 },
  struck: { textDecorationLine: 'line-through' },
  meta: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    alignItems: 'center',
    gap: space[1],
  },
  shrink: { flexShrink: 1 },
  keep: { flexShrink: 0, maxWidth: '100%' },
  avatars: { flexDirection: 'row', alignItems: 'center', paddingTop: 2 },
  belowAvatars: { paddingTop: space[1], alignSelf: 'flex-start' },
  more: { marginLeft: MORE_GAP },
});

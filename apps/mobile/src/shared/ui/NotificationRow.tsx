import type { ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { radius, space, useTheme, type ColorToken } from '../theme';
import { Icon, type IconComponent } from './Icon';
import { Avatar } from './People';
import { Text } from './Text';

export const LARGE_TEXT = 1.5; // 200% font: title up to 3 lines, buttons stacked (C-31)

export type NotificationRowVisual =
  | {
      kind: 'person';
      name: string;
      uri?: string | null;
      deleted?: boolean;
      icon: IconComponent;
      iconColor?: ColorToken;
    }
  | { kind: 'system'; icon: IconComponent };

// C-31 NotificationRow: picture · title (≤ 2 lines, 600 when unread) · time top right with the
// unread dot under it · body (≤ 2) · source (1 line) · optional buttons. The whole row is one
// button; the buttons (`children`) stay separate elements.
export function NotificationRow({
  visual,
  title,
  body,
  source,
  time,
  unread,
  unreadLabel,
  onPress,
  note,
  children,
}: {
  visual: NotificationRowVisual;
  title: string;
  body?: string | null;
  source?: string | null;
  time: string;
  unread: boolean;
  unreadLabel: string; // "Chưa đọc. "
  onPress?: () => void;
  note?: string; // under the buttons: why they are off ("Cần kết nối mạng…")
  children?: ReactNode;
}) {
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  const large = fontScale >= LARGE_TEXT;
  const label = [unread ? unreadLabel + title : title, body, source, time]
    .filter(Boolean)
    .join(', ');
  return (
    <View style={styles.outer}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        style={({ pressed }) => [
          styles.row,
          pressed && { backgroundColor: colors['surface-2'] },
        ]}
      >
        <Picture visual={visual} />
        <View style={styles.text}>
          <View style={styles.top}>
            <Text
              weight={unread ? '600' : '400'}
              numberOfLines={large ? 3 : 2}
              style={styles.title}
            >
              {title}
            </Text>
            <View style={styles.right}>
              <Text variant="label" color="text-tertiary">
                {time}
              </Text>
              {unread && (
                <View
                  style={[styles.dot, { backgroundColor: colors.primary }]}
                />
              )}
            </View>
          </View>
          {!!body && (
            <Text
              variant="body-sm"
              color="text-secondary"
              numberOfLines={2}
              style={[styles.body, unread && styles.besideDot]}
            >
              {body}
            </Text>
          )}
          {!!source && (
            <Text
              variant="label"
              color="text-tertiary"
              numberOfLines={1}
              style={unread && styles.besideDot}
            >
              {source}
            </Text>
          )}
        </View>
      </Pressable>
      {children && (
        <View style={[styles.actions, large && styles.actionsStacked]}>
          {children}
        </View>
      )}
      {!!note && (
        <Text variant="label" color="text-tertiary" style={styles.note}>
          {note}
        </Text>
      )}
      <View style={[styles.divider, { backgroundColor: colors.border }]} />
    </View>
  );
}

function Picture({ visual }: { visual: NotificationRowVisual }) {
  const { colors } = useTheme();
  if (visual.kind === 'system')
    return (
      <View style={[styles.square, { backgroundColor: colors['surface-2'] }]}>
        <Icon as={visual.icon} size="md" color="text-secondary" />
      </View>
    );
  return (
    <View>
      <Avatar name={visual.name} uri={visual.uri} deleted={visual.deleted} />
      <View
        style={[
          styles.typeIcon,
          { backgroundColor: colors['surface-3'], borderColor: colors.bg },
        ]}
      >
        <Icon
          as={visual.icon}
          size="xxs"
          color={visual.iconColor ?? 'text-secondary'}
        />
      </View>
    </View>
  );
}

const PICTURE = 40;
const TYPE_ICON = 20;
const GAP = 12; // C-31: text column 12 from the picture, rows 12 tall padding
const TEXT_LEFT = space[3] + PICTURE + GAP;

const styles = StyleSheet.create({
  outer: { alignSelf: 'stretch' },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: GAP,
    paddingHorizontal: space[3],
    paddingVertical: GAP,
  },
  square: {
    width: PICTURE,
    height: PICTURE,
    borderRadius: radius.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeIcon: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: TYPE_ICON,
    height: TYPE_ICON,
    borderRadius: TYPE_ICON / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, minWidth: 0, gap: 2 },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: space[2] },
  title: { flex: 1, minWidth: 0 },
  right: { alignItems: 'flex-end', gap: space[1], paddingTop: 2 },
  // Under the time but out of the flow: a taller right column pushed the next line down.
  dot: {
    position: 'absolute',
    top: '100%',
    marginTop: space[1],
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  besideDot: { paddingRight: space[3] },
  body: { marginTop: 2 },
  actions: {
    flexDirection: 'row',
    gap: space[2],
    paddingLeft: TEXT_LEFT,
    paddingRight: space[3],
    paddingBottom: GAP,
    marginTop: -space[1],
  },
  actionsStacked: { flexDirection: 'column', alignItems: 'stretch' },
  note: {
    paddingLeft: TEXT_LEFT,
    paddingRight: space[3],
    paddingBottom: GAP,
    marginTop: -space[2],
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: TEXT_LEFT,
  },
});

import { useState, type ReactNode } from 'react';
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

// C-31 NotificationRow: picture · title (≤ 2 lines, 600 when unread) · unread dot top right ·
// body (≤ 2) · source (1 line) with the time at its right · optional buttons. The whole row,
// around the buttons too, is one touch area; the buttons (`children`) stay separate elements.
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
  action,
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
  action?: ReactNode; // one IconButton at the right end ("Nhắn tin"): the row keeps its height
  children?: ReactNode; // buttons under the text, where an answer is waited for
}) {
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  const large = fontScale >= LARGE_TEXT;
  const label = [unread ? unreadLabel + title : title, body, source, time]
    .filter(Boolean)
    .join(', ');
  const bodyText = !!body && (
    <Text
      variant="body-sm"
      color="text-secondary"
      numberOfLines={2}
      style={styles.body}
    >
      {body}
    </Text>
  );
  // Two touch areas act as one: the outer takes the space around the buttons, the inner is what the
  // screen reader stops at (an accessible outer would hide the buttons from it).
  const [pressed, setPressed] = useState(false);
  const touch = {
    onPress,
    onPressIn: () => setPressed(true),
    onPressOut: () => setPressed(false),
  };
  return (
    <Pressable
      accessible={false}
      {...touch}
      style={[
        styles.outer,
        pressed && { backgroundColor: colors['surface-2'] },
      ]}
    >
      <View style={styles.line}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          {...touch}
          style={styles.row}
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
              {unread && (
                <View
                  style={[styles.dot, { backgroundColor: colors.primary }]}
                />
              )}
            </View>
            {!!source && bodyText}
            <View style={styles.last}>
              {source ? (
                <Text
                  variant="label"
                  color="text-tertiary"
                  numberOfLines={1}
                  style={styles.grow}
                >
                  {source}
                </Text>
              ) : (
                <View style={styles.grow}>{bodyText}</View>
              )}
              <Text variant="label" color="text-tertiary">
                {time}
              </Text>
            </View>
          </View>
        </Pressable>
        {action && <View style={styles.action}>{action}</View>}
      </View>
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
    </Pressable>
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
  line: { flexDirection: 'row', alignItems: 'center' },
  action: { marginLeft: -space[2], paddingRight: space[1] },
  row: {
    flex: 1,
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
  dot: { marginTop: space[2], width: 8, height: 8, borderRadius: 4 },
  last: { flexDirection: 'row', alignItems: 'flex-end', gap: space[2] },
  grow: { flex: 1, minWidth: 0 },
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

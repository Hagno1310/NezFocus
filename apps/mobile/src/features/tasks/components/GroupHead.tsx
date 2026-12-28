import { ChevronDown, ChevronRight } from 'lucide-react-native';
import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { radius, size, space, useTheme } from '../../../shared/theme';
import { Icon } from '../../../shared/ui/Icon';
import { Text } from '../../../shared/ui/Text';

// Heads its block: "Quá hạn" + count in `danger`; "Đã xong" folds, its chevron last (S-TASK-01, S-TASK-02).
export function GroupHead({
  label,
  count,
  danger = false,
  fold,
}: {
  label: string;
  count?: number;
  danger?: boolean;
  fold?: { open: boolean; toggle: () => void };
}) {
  const { colors } = useTheme();
  const color = danger ? 'danger' : 'text-primary';
  return (
    <Pressable
      accessibilityRole={fold ? 'button' : 'header'}
      accessibilityState={fold ? { expanded: fold.open } : undefined}
      disabled={!fold}
      onPress={fold?.toggle}
      style={styles.head}
    >
      <Text variant="headline" color={color}>
        {label}
      </Text>
      {count !== undefined && (
        <View style={[styles.count, { backgroundColor: colors['surface-3'] }]}>
          <Text variant="label" weight="600" color="text-primary">
            {count}
          </Text>
        </View>
      )}
      {fold && (
        <View style={styles.chevron}>
          <Icon
            as={fold.open ? ChevronDown : ChevronRight}
            size="md"
            color="text-secondary"
          />
        </View>
      )}
    </Pressable>
  );
}

// Edge to edge on `surface-1` like the groups of S-TASK-01.
export function Block({
  style,
  children,
}: {
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.block,
        { backgroundColor: colors['surface-1'], borderColor: colors.border },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    borderTopWidth: size.hairline,
    borderBottomWidth: size.hairline,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingTop: space[4],
    paddingBottom: space[2],
    paddingHorizontal: space[3],
  },
  count: {
    minWidth: 24,
    alignItems: 'center',
    paddingHorizontal: space[2],
    borderRadius: radius.full,
  },
  chevron: { marginLeft: 'auto' },
});

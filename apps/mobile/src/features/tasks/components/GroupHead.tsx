import { ChevronDown, ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { radius, space, useTheme } from '../../../shared/theme';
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

const styles = StyleSheet.create({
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

import { Circle, CircleDot } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { size, space, useTheme } from '../theme';
import { Icon, type IconComponent } from './Icon';
import { Text } from './Text';

// C-34 RadioRow (board `C-34 · RadioRow · …`): one choice of a pick-one list, 56 high.
// `typeIcon`: the kind of thing picked (`hash` for a text channel).
export function RadioRow({
  label,
  description,
  typeIcon,
  leading,
  selected,
  onPress,
  disabled = false,
  dense = false,
  wrap = false,
}: {
  label: string;
  description?: string;
  typeIcon?: IconComponent;
  // Same spot as typeIcon, for a non-icon marker (S-ME-02 status sheet: PresenceDot).
  leading?: ReactNode;
  selected: boolean;
  onPress: () => void;
  // S-SET-07 `offline`: the cached choice shows, nothing can be picked.
  disabled?: boolean;
  // A list of short choices inside a sheet or dialog (08 S-SET-03 `timeout-sheet`, `ban-confirm`):
  // the frame draws 44; DESIGN.md › touch keeps 48.
  dense?: boolean;
  // The label wraps instead of cutting (10 S-MOD-EDGE `large-text-report`: rows grow with the text).
  wrap?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={description ? `${label}, ${description}` : label}
      accessibilityState={{ selected, disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.row,
        dense && styles.dense,
        description !== undefined && styles.withDescription,
        pressed && { backgroundColor: colors['overlay-pressed'] },
      ]}
    >
      <Icon
        as={selected ? CircleDot : Circle}
        size="lg"
        color={selected && !disabled ? 'primary' : 'text-tertiary'}
      />
      {typeIcon && <Icon as={typeIcon} size="md" color="text-secondary" />}
      {leading && <View style={styles.leading}>{leading}</View>}
      <View style={styles.text}>
        <Text
          numberOfLines={wrap ? undefined : 1}
          color={disabled ? 'text-tertiary' : 'text-primary'}
        >
          {label}
        </Text>
        {description && (
          <Text
            variant="label"
            color={disabled ? 'text-tertiary' : 'text-secondary'}
          >
            {description}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: size.settingsRow,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2] + space[1],
  },
  dense: { minHeight: size.touch },
  // 00-components C-34: with a description the row grows with the text, icons on the first line.
  withDescription: {
    alignItems: 'flex-start',
    paddingVertical: space[2] + space[1],
  },
  leading: {
    width: size.icon.lg,
    height: size.icon.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: space[1] / 2 },
});

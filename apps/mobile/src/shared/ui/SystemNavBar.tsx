import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';

// Coloured band behind the system navigation buttons.
export function SystemNavBar() {
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();
  if (!bottom) return null;
  return (
    <View
      pointerEvents="none"
      style={[
        styles.bar,
        {
          height: bottom,
          backgroundColor: colors['surface-2'],
          borderTopColor: colors.border,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});

import { ROLE_COLORS, roleColorHex } from '@nezfocus/shared';
import { Ban, Check, Lock, Shield } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  disabledOpacity,
  radius,
  size,
  space,
  useTheme,
} from '../../../shared/theme';
import { Icon } from '../../../shared/ui/Icon';
import { Text } from '../../../shared/ui/Text';

// In the order of [no colour, ...ROLE_COLORS].
const NAMES = [
  'none',
  'blue',
  'violet',
  'pink',
  'red',
  'orange',
  'yellow',
  'green',
  'teal',
] as const;

// The shield of a role in its colour; a role the caller cannot manage shows a lock.
export function RoleIcon({
  color,
  locked = false,
}: {
  color: number | undefined;
  locked?: boolean;
}) {
  const hex = roleColorHex(color);
  if (locked || !hex)
    return (
      <Icon as={locked ? Lock : Shield} size="lg" color="text-secondary" />
    );
  return (
    <Shield size={size.icon.lg} color={hex} fill={`${hex}40`} strokeWidth={2} />
  );
}

// S-SET-02 `create-sheet`, `edit-role`: eight colours and "no colour", one selected.
export function RoleColorPicker({
  value,
  onChange,
  disabled = false,
}: {
  value: number;
  onChange: (color: number) => void;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <View style={[styles.picker, disabled && styles.dim]}>
      <Text variant="label" weight="600" color="text-secondary">
        {t('servers.roles.color')}
      </Text>
      <View accessibilityRole="radiogroup" style={styles.swatches}>
        {[0, ...ROLE_COLORS].map((color, i) => {
          const on = color === value;
          const hex = roleColorHex(color);
          return (
            <Pressable
              key={color}
              accessibilityRole="radio"
              accessibilityLabel={t(`servers.roles.colors.${NAMES[i]!}`)}
              accessibilityState={{ checked: on, disabled }}
              disabled={disabled}
              onPress={() => onChange(color)}
              style={({ pressed }) => [
                styles.target,
                pressed && { backgroundColor: colors['overlay-pressed'] },
              ]}
            >
              <View
                style={[
                  styles.swatch,
                  { backgroundColor: hex ?? colors['surface-3'] },
                  on && { borderColor: colors['text-primary'] },
                ]}
              >
                {on ? (
                  <Check
                    size={size.icon.base}
                    color={hex ? '#FFFFFF' : colors['text-primary']}
                    strokeWidth={3}
                  />
                ) : (
                  !hex && <Icon as={Ban} size="md" color="text-tertiary" />
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  picker: { marginTop: space[2] },
  // One row of nine: a target is 36 wide on a 360 phone, 48 high.
  swatches: { flexDirection: 'row' },
  target: {
    flex: 1,
    maxWidth: size.touch,
    height: size.touch,
    borderRadius: radius.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dim: { opacity: disabledOpacity },
});

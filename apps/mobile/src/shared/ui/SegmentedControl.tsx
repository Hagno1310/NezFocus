import { Check, Slash, X } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import {
  disabledOpacity,
  fontFamily,
  fontScale,
  radius,
  size,
  space,
  touchSlop,
  useTheme,
  type ColorToken,
} from '../theme';
import { Icon, type IconComponent } from './Icon';
import { Text } from './Text';
import { Tooltip } from './Tooltip';

// The chosen item sits above the track: white on light, the lighter surface with an edge on dark.
const THUMB = { light: 'surface-1', dark: 'surface-3' } as const;
const thumbStyle = (
  scheme: 'light' | 'dark',
  colors: Record<ColorToken, string>,
  selected: boolean,
) => ({
  backgroundColor: selected ? colors[THUMB[scheme]] : undefined,
  // Every item keeps the edge width so the label does not move when the choice changes.
  ...(scheme === 'dark' && {
    borderWidth: 1,
    borderColor: selected ? colors['border-input'] : 'transparent',
  }),
});

const GAP = size.segmentInset;
const NARROW = 380; // the 360 frames
const slop = touchSlop(size.segment);

export type Segment<K extends string> = {
  key: K;
  label: string;
  count?: number | string; // a string for "99+"
  // S-DM-04 "Đang chờ · 1": incoming requests in `danger` 700 (chốt 20/11/2026).
  countTone?: 'danger';
  icon?: IconComponent;
  disabled?: boolean;
  // A number label ("25/5"): Unbounded 600 whether picked or not (03 S-ROOM-03 › Chốt khi làm code).
  numeric?: boolean;
};

// C-20: switches between views of the same content. Never primary or phase colours.
export function SegmentedControl<K extends string>({
  segments,
  value,
  onChange,
  dense = false,
}: {
  segments: Segment<K>[];
  value: K;
  onChange: (key: K) => void;
  dense?: boolean; // padding 8 instead of 16: the 3 items of the drawer (frame S-HOME-03)
}) {
  const { t } = useTranslation();
  const { colors, scheme } = useTheme();
  const [tip, setTip] = useState<K | null>(null);
  // With a counted item, or in the narrow drawer (#304), the others start from their own text, so a long label is not cut.
  const counted = segments.some((s) => s.count !== undefined);
  const { width } = useWindowDimensions();
  return (
    <View
      accessibilityRole="tablist"
      style={[styles.track, { backgroundColor: colors['surface-2'] }]}
    >
      {segments.map((s, i) => {
        const selected = s.key === value;
        const fg: ColorToken = s.disabled
          ? 'text-tertiary'
          : selected
            ? 'text-primary'
            : 'text-secondary';
        return (
          <Pressable
            // Remount on fit ↔ even: Fabric kept the old width when "· 1" went away (S-DM-04, Poco).
            key={`${s.key}:${s.count === undefined ? 'even' : 'fit'}`}
            accessibilityRole="tab"
            accessibilityLabel={
              s.count === undefined ? s.label : `${s.label}, ${s.count}`
            }
            accessibilityState={{ selected, disabled: !!s.disabled }}
            accessibilityHint={t('ui.position', {
              index: i + 1,
              total: segments.length,
            })}
            disabled={s.disabled}
            hitSlop={{ top: slop, bottom: slop }}
            onPress={() => onChange(s.key)}
            onLongPress={() => setTip(s.key)}
            onPressOut={() => setTip(null)}
            style={({ pressed }) => [
              styles.segment,
              // C-20: a segment with a count is as wide as its text; the rest share the width.
              s.count !== undefined
                ? styles.fit
                : counted || dense
                  ? styles.grow
                  : styles.even,
              dense && { paddingHorizontal: space[2] },
              // 4 items: padding 4, 2 on a 360 screen (S-DM-04, chốt 20/11/2026).
              segments.length >= 4 && {
                paddingHorizontal: width < NARROW ? 2 : 4,
              },
              thumbStyle(scheme, colors, selected),
              pressed &&
                !selected && { backgroundColor: colors['overlay-pressed'] },
            ]}
          >
            {/* Board Segment/item: label, icon 14, then "· 3" in the label's style. */}
            <Text
              variant="body-sm"
              weight={selected || s.numeric ? '600' : '500'}
              color={fg}
              numberOfLines={1}
              maxFontSizeMultiplier={fontScale.narrowLabel}
              style={[styles.shrink, s.numeric && styles.numeric]}
            >
              {s.label}
            </Text>
            {s.icon && <Icon as={s.icon} size="xs" color={fg} />}
            {s.count !== undefined && (
              <Text
                variant="body-sm"
                weight={s.countTone ? '700' : selected ? '600' : '500'}
                color={s.countTone && !s.disabled ? s.countTone : fg}
                maxFontSizeMultiplier={fontScale.narrowLabel}
              >
                {`· ${s.count}`}
              </Text>
            )}
            {tip === s.key && <Tooltip text={s.label} />}
          </Pressable>
        );
      })}
    </View>
  );
}

export type TriValue = 'deny' | 'default' | 'allow';

const triOptions: { value: TriValue; icon: IconComponent; on: ColorToken }[] = [
  { value: 'deny', icon: X, on: 'danger' },
  { value: 'default', icon: Slash, on: 'text-secondary' },
  { value: 'allow', icon: Check, on: 'success' },
];

// C-20 `tri-state`: picks a value (radiogroup), meaning carried by the icon (NFR-A11Y-02).
export function TriState({
  label,
  value,
  onChange,
  disabled = false,
  allowDisabled = false,
}: {
  label: string;
  value: TriValue;
  onChange: (v: TriValue) => void;
  disabled?: boolean;
  allowDisabled?: boolean;
}) {
  const { t } = useTranslation();
  const { colors, scheme } = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={[
        styles.track,
        styles.tri,
        { backgroundColor: colors['surface-2'] },
        disabled && styles.dim,
      ]}
    >
      {triOptions.map((o, i) => {
        const selected = o.value === value;
        const off = disabled || (allowDisabled && o.value === 'allow');
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityLabel={`${label}, ${t(`ui.tri.${o.value}`)}, ${t('ui.position', { index: i + 1, total: 3 })}`}
            accessibilityState={{ selected, disabled: off }}
            disabled={off}
            hitSlop={{
              top: touchSlop(size.tri.height),
              bottom: touchSlop(size.tri.height),
            }}
            onPress={() => onChange(o.value)}
            style={[
              styles.triItem,
              thumbStyle(scheme, colors, selected),
              !disabled && off && styles.dim,
            ]}
          >
            <Icon
              as={o.icon}
              size="sm"
              color={selected ? o.on : 'text-tertiary'}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    borderRadius: radius.button,
    padding: GAP,
    gap: GAP,
  },
  segment: {
    height: size.segment - GAP * 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: size.iconGap,
    paddingHorizontal: space[3],
    borderRadius: radius.input,
  },
  even: { flex: 1, minWidth: 0 },
  grow: { flexGrow: 1, flexShrink: 1, flexBasis: 'auto', minWidth: 0 },
  fit: { flexShrink: 0 },
  shrink: { flexShrink: 1 },
  numeric: { fontFamily: fontFamily.numeric },
  tri: { alignSelf: 'flex-start' },
  triItem: {
    width: size.tri.width,
    height: size.tri.height,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.badge,
  },
  dim: { opacity: disabledOpacity },
});

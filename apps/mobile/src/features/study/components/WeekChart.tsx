import type { StudyDay } from '@nezfocus/shared';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { weekChart, type DayTone } from '../../../domain/study/stats';
import {
  fontScale,
  space,
  useTheme,
  type ColorToken,
} from '../../../shared/theme';
import { Text } from '../../../shared/ui/Text';
import { barLabel } from '../../../domain/study/stats';
import { minutesText, weekdays, weekdaysLong } from '../format';

// 04 › week-spike: the tallest column is 54; a day with minutes is at least 4; 0 is a flat 2.
const H = 54;
const MIN = 4;
const FLAT = 2;
const NUMBER = 20; // room for the number above the tallest column
const LINE_ROOM = 2;
const KEY = 16;
const REACHED_OPACITY = 0.45;

const tone: Record<DayTone, ColorToken> = {
  today: 'primary',
  reached: 'primary',
  below: 'border',
};

// 04 › Biểu đồ tuần, for S-STUDY-01 and S-STUDY-03. Not a shared component.
// Numbers above the columns only on S-STUDY-03 (frames of S-STUDY-01 have none).
export function WeekChart({
  days,
  today,
  showNumbers = false,
  surface = 'bg',
}: {
  days: readonly StudyDay[];
  today: string;
  showNumbers?: boolean;
  surface?: ColorToken; // what the chart sits on
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { bars, line } = weekChart(days, today);
  const names = weekdays(t);
  const longNames = weekdaysLong(t);
  // Without numbers, a little room so the line at the top (empty-week) is not clipped.
  const top = showNumbers ? NUMBER : LINE_ROOM;
  const lineY = top + H - line * H;
  return (
    <View>
      <View style={{ height: top + H }}>
        {/* Drawn first so the columns and their numbers sit on top of it. */}
        <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
          <Line
            x1={0}
            x2="100%"
            y1={lineY}
            y2={lineY}
            stroke={colors['border-input']}
            strokeWidth={1}
            strokeDasharray="4 4"
          />
        </Svg>
        <View style={styles.bars}>
          {bars.map((b, i) => (
            <View
              key={b.date}
              accessible
              accessibilityLabel={t('study.chartA11y', {
                weekday: longNames[i],
                minutes: minutesText(t, b.minutes),
              })}
              style={styles.column}
            >
              {!b.future && (
                <>
                  {/* 04 › Biểu đồ tuần: the 15-minute line never strikes through a number. */}
                  {showNumbers && (
                    <Text
                      variant="numeric-inline"
                      color="text-secondary"
                      maxFontSizeMultiplier={fontScale.narrowLabel}
                      numberOfLines={1}
                      style={{ backgroundColor: colors[surface] }}
                    >
                      {barLabel(b.minutes)}
                    </Text>
                  )}
                  {/* Opaque underlay: the softened `primary` of a reached day must hide the line. */}
                  <View
                    style={[
                      styles.bar,
                      {
                        height: b.minutes ? Math.max(MIN, b.height * H) : FLAT,
                        backgroundColor: colors[surface],
                      },
                    ]}
                  >
                    <View
                      style={[
                        StyleSheet.absoluteFill,
                        styles.barFill,
                        {
                          backgroundColor: colors[tone[b.tone]],
                          opacity: b.tone === 'reached' ? REACHED_OPACITY : 1,
                        },
                      ]}
                    />
                  </View>
                </>
              )}
            </View>
          ))}
        </View>
      </View>
      <View style={[styles.bars, styles.axis]}>
        {bars.map((b, i) => (
          <Text
            key={b.date}
            variant="label"
            color={b.today ? 'text-primary' : 'text-tertiary'}
            weight={b.today ? '700' : undefined}
            maxFontSizeMultiplier={fontScale.narrowLabel}
            style={styles.day}
          >
            {names[i]}
          </Text>
        ))}
      </View>
      {/* The dashed line's key sits under the axis, so the columns get the full width. */}
      <View style={styles.key}>
        <Svg width={KEY} height={2}>
          <Line
            x1={0}
            x2={KEY}
            y1={1}
            y2={1}
            stroke={colors['border-input']}
            strokeWidth={1}
            strokeDasharray="4 4"
          />
        </Svg>
        <Text
          variant="label"
          color="text-tertiary"
          maxFontSizeMultiplier={fontScale.narrowLabel}
        >
          {t('study.line15')}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bars: {
    flexDirection: 'row',
    gap: space[2],
    height: '100%',
  },
  column: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  bar: { alignSelf: 'stretch', borderRadius: 2 },
  barFill: { borderRadius: 2 },
  key: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    marginTop: space[1],
  },
  axis: { height: undefined, marginTop: space[1] },
  day: { flex: 1, textAlign: 'center' },
});

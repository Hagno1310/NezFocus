import {
  addDays,
  averageMinutesPerDay,
  periodOf,
  type StatsView,
  type StudySessionRow,
  type StudyStatsResponse,
} from '@nezfocus/shared';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { StreakFlame } from '../../../shared/ui/StreakFlame';
import type { TFunction } from 'i18next';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import {
  canGoBack,
  canGoForward,
  comparison,
  isCurrentPeriod,
  cellLevel,
  isMilestone,
  monthLabel,
  monthRows,
  sessionLine,
  weekCells,
  weekRange,
  stepDate,
  weekdayOf,
  type DayCell,
} from '../../../domain/study/stats';
import { ConnectionBanner } from '../../gateway/components/ConnectionBanner';
import { useOnline } from '../../gateway/hooks/useOnline';
import {
  fontScale,
  radius,
  size,
  space,
  useTheme,
} from '../../../shared/theme';
import { Button, IconButton } from '../../../shared/ui/Button';
import { EmptyState, Skeleton } from '../../../shared/ui/Feedback';
import { Mascot } from '../../../shared/ui/Mascot';
import { ScreenHeader } from '../../../shared/ui/ScreenHeader';
import { SegmentedControl } from '../../../shared/ui/SegmentedControl';
import {
  MonthCalendar,
  NumberText,
  SessionRow,
  StatText,
} from '../../../shared/ui/Stats';
import { Text } from '../../../shared/ui/Text';
import { Tooltip } from '../../../shared/ui/Tooltip';
import { Today } from '../components/Today';
import { WeekChart } from '../components/WeekChart';
import {
  allTimeText,
  minutesText,
  sessionSecondsText,
  weekdays,
  weekdaysLong,
} from '../format';
import { FIRST_FOCUS, useBeginSolo } from '../hooks/useBeginSolo';
import {
  useLiveFocusSeconds,
  useSessionHistory,
  useStudyStats,
} from '../hooks/useStudyStats';

type T = TFunction;

const NBSP = String.fromCharCode(0xa0);
// 4-week grid: reached days in three shades of `primary` (15–44, 45–89, 90+ minutes).
const LEVEL_OPACITY = { 1: 0.35, 2: 0.65, 3: 1 } as const;

// S-STUDY-03. Streak, today's progress and all-time are always the current numbers (from the
// current week), never those of the period being viewed.
export function StatsScreen({
  initialDate,
  onBack,
  onOpenSolo,
}: {
  initialDate?: string;
  onBack: () => void;
  onOpenSolo: () => void;
}) {
  const { t } = useTranslation();
  const online = useOnline();
  const [view, setView] = useState<StatsView>('week');
  // Pinned once known: past midnight the screen keeps the period being viewed.
  const [date, setDate] = useState(initialDate);
  const current = useStudyStats('week').data;
  if (!date && current) setDate(current.today);
  const period = useStudyStats(view, date);
  const history = useSessionHistory(view, date);
  const { begin } = useBeginSolo({ onOpenSolo });

  // A period never loaded while offline shows the previous one as placeholder: not this period.
  const p = period.isPlaceholderData && !online ? undefined : period.data;
  const today = current?.today ?? p?.today;
  const shown = date ? periodOf(view, date) : null;
  const never = current && !current.first_date;

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
    const nearEnd =
      layoutMeasurement.height + contentOffset.y >= contentSize.height - 200;
    if (nearEnd && history.hasNextPage && !history.isFetchingNextPage)
      void history.fetchNextPage();
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader title={t('study.stats.title')} onBack={onBack} />
      <ConnectionBanner />
      <ScrollView
        contentContainerStyle={styles.content}
        onScroll={onScroll}
        scrollEventThrottle={200}
      >
        {/* Not tied to the period below: streak, today and all-time stay on top in their own card. */}
        {current && !never && (
          <Block>
            <Current stats={current} />
            <NumberText
              variant="body"
              color="text-primary"
              text={t('study.stats.allTime', {
                d: allTimeText(t, current.all_time_minutes),
              })}
            />
          </Block>
        )}
        <SegmentedControl
          segments={[
            { key: 'week', label: t('study.stats.week') },
            { key: 'month', label: t('study.stats.month') },
          ]}
          value={view}
          onChange={setView}
        />
        {shown && today && (
          <PeriodPicker
            label={
              view === 'week'
                ? weekRange(shown.from, shown.to, today)
                : t('study.stats.monthLabel', { month: monthLabel(shown.from) })
            }
            back={
              !never &&
              !!current &&
              canGoBack({ first_date: current.first_date, from: shown.from })
            }
            forward={!never && canGoForward({ to: shown.to, today })}
            onStep={(dir) => setDate(stepDate(view, date!, dir, today))}
          />
        )}
        {never ? (
          <EmptyState
            mascot
            title={t('study.home.neverTitle')}
            action={{
              label: t('study.home.neverStart'),
              variant: 'secondary',
              onPress: () => void begin(FIRST_FOCUS, false),
            }}
          />
        ) : (
          <>
            {p && p.from === shown?.from ? (
              <>
                <Block>
                  <PeriodNumbers stats={p} t={t} />
                </Block>
                {view === 'week' && (
                  <Block>
                    <FourWeeks to={p.from} today={p.today} />
                  </Block>
                )}
              </>
            ) : !online ? (
              <EmptyState title={t('study.stats.offline')} />
            ) : (
              <Skeleton width="100%" height={160} />
            )}
            {(p || online) && (
              <Block>
                <History
                  history={history}
                  stats={p}
                  view={view}
                  online={online}
                />
              </Block>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

// One card per topic so each number reads with the group it belongs to.
function Block({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.block,
        { backgroundColor: colors['surface-1'], borderColor: colors.border },
      ]}
    >
      {children}
    </View>
  );
}

function PeriodPicker({
  label,
  back,
  forward,
  onStep,
}: {
  label: string;
  back: boolean;
  forward: boolean;
  onStep: (dir: -1 | 1) => void;
}) {
  const { t } = useTranslation();
  const [tip, setTip] = useState(false);
  return (
    <View style={styles.picker}>
      {/* Long press on the disabled "‹" says why (S-STUDY-03 › Thể hiện kỳ). */}
      {/* No `disabled` here: on Android it setEnabled(false)s the wrapper (apps/mobile/AGENTS.md). */}
      <Pressable
        onLongPress={back ? undefined : () => setTip(true)}
        onPressOut={() => setTip(false)}
      >
        <IconButton
          icon={ChevronLeft}
          label={t('study.stats.prev')}
          disabled={!back}
          onPress={() => onStep(-1)}
        />
        {tip && <Tooltip text={t('study.stats.noEarlier')} />}
      </Pressable>
      <Text variant="headline" style={styles.pickerLabel}>
        {label}
      </Text>
      <IconButton
        icon={ChevronRight}
        label={t('study.stats.next')}
        disabled={!forward}
        onPress={() => onStep(1)}
      />
    </View>
  );
}

function Current({ stats }: { stats: StudyStatsResponse }) {
  const { t } = useTranslation();
  const streak = stats.current_streak_days;
  const longest = t('study.stats.longest', { days: stats.longest_streak_days });
  return (
    <View style={styles.group}>
      {isMilestone(streak) && (
        <View style={styles.milestone}>
          <Mascot mood="happy" size={size.mascotSummary} />
          <NumberText
            variant="headline"
            color="text-primary"
            text={t('study.stats.milestone', { days: streak })}
          />
        </View>
      )}
      <View style={styles.streak}>
        <StreakFlame size={size.icon.xl} streak={streak} />
        <StatText text={`${streak} ${t('study.streakUnit')}`} />
      </View>
      {/* STUDY-03 AC2: neutral, no mascot. Frames: plain label text; "Dài nhất: 14 ngày" never splits. */}
      <Text variant="label" color="text-secondary">
        {streak
          ? longest
          : `${t('study.streakZero')} · ${longest.replaceAll(' ', NBSP)}`}
      </Text>
      <Today minutes={stats.today_minutes} />
    </View>
  );
}

function PeriodNumbers({ stats, t }: { stats: StudyStatsResponse; t: T }) {
  const [tip, setTip] = useState(false);
  const c = comparison(stats);
  const running = isCurrentPeriod(stats);
  const v = stats.view;
  const title =
    v === 'month'
      ? t('study.stats.monthTitle', { month: monthLabel(stats.from) })
      : running
        ? t('study.stats.thisWeek')
        : t('study.stats.weekTitle', {
            range: weekRange(stats.from, stats.to, stats.today),
          });
  const compare =
    c.kind === 'diff'
      ? t(`study.stats.diff.${v}`, {
          sign: c.minutes > 0 ? '+' : '−',
          d: minutesText(t, Math.abs(c.minutes)),
        })
      : c.kind === 'none-before'
        ? t(`study.stats.none.${v}`)
        : c.kind === 'equal'
          ? t(`study.stats.equal.${v}`)
          : null;
  const avg = averageMinutesPerDay(stats.total_minutes, stats);
  return (
    <View style={styles.group}>
      <Text variant="label" color="text-secondary">
        {title}
      </Text>
      <StatText text={minutesText(t, stats.total_minutes)} />
      {compare && (
        <Pressable
          disabled={!running}
          onLongPress={() => setTip(true)}
          onPressOut={() => setTip(false)}
        >
          <NumberText text={compare} />
          {tip && <Tooltip text={t('study.stats.partial')} />}
        </Pressable>
      )}
      {/* On the first day the average would just repeat the total. */}
      {stats.today !== stats.from && (
        <NumberText
          text={t('study.stats.average', { d: minutesText(t, avg) })}
        />
      )}
      {v === 'week' ? (
        <WeekChart
          days={stats.days}
          today={stats.today}
          showNumbers
          surface="surface-1"
        />
      ) : (
        <MonthCalendar
          title={t('study.stats.calendarTitle', {
            month: monthLabel(stats.from),
            total: minutesText(t, stats.total_minutes),
          })}
          weekdays={weekdays(t)}
          rows={monthRows(stats.days, stats.today).map((row) =>
            row.map((c) => c && { ...c, a11y: dayA11y(t, c) }),
          )}
        />
      )}
      {/* empty-week: no split line when nothing was studied. */}
      {stats.total_minutes > 0 && (
        <Text variant="label" color="text-secondary">
          {t('study.stats.split', {
            room: minutesText(t, stats.room_minutes),
            solo: minutesText(t, stats.solo_minutes),
          })}
        </Text>
      )}
    </View>
  );
}

function dayA11y(t: T, c: DayCell) {
  const day = t('study.stats.dayA11y', {
    weekday: weekdaysLong(t)[weekdayOf(c.date)],
    day: c.day,
    month: Number(c.date.slice(5, 7)),
  });
  if (c.state === 'future') return `${day}, ${t('study.stats.futureA11y')}`;
  const minutes = minutesText(t, c.minutes);
  return c.state === 'reached'
    ? `${day}, ${minutes}, ${t('study.stats.reachedA11y')}`
    : `${day}, ${minutes}`;
}

// Week view only: four weeks ending with the one being viewed, a cell per day.
function FourWeeks({ to, today }: { to: string; today: string }) {
  // keepPreviousData would show a neighbour's week in a row while it loads, duplicating a row.
  const fresh = (q: ReturnType<typeof useStudyStats>) =>
    q.isPlaceholderData ? undefined : q.data;
  const weeks = [
    fresh(useStudyStats('week', addDays(to, -21))),
    fresh(useStudyStats('week', addDays(to, -14))),
    fresh(useStudyStats('week', addDays(to, -7))),
  ];
  const last = fresh(useStudyStats('week', to));
  const { colors } = useTheme();
  const { t } = useTranslation();
  // Weeks not loaded yet (or offline) are left out rather than hiding the grid.
  const loaded = [...weeks, last].filter((w) => !!w);
  if (!loaded.length) return null;
  const shade = (level: 1 | 2 | 3) => ({
    backgroundColor: colors.primary,
    opacity: LEVEL_OPACITY[level],
  });
  const outline = {
    borderWidth: size.hairline,
    borderColor: colors['border-input'],
  };
  return (
    <View style={styles.grid}>
      <Text variant="label" color="text-secondary">
        {t('study.stats.fourWeeks')}
      </Text>
      {/* Weekday labels above the grid. */}
      <View style={styles.gridRow}>
        {weekdays(t).map((d) => (
          <Text
            key={d}
            variant="label"
            color="text-tertiary"
            style={styles.gridHead}
          >
            {d}
          </Text>
        ))}
      </View>
      {loaded.map((w) => (
        <View key={w.from} style={styles.gridRow}>
          {weekCells(w.days, today).map((c) => {
            const level = cellLevel(c.minutes);
            return (
              <View
                key={c.date}
                accessible
                accessibilityLabel={dayA11y(t, c)}
                style={[styles.gridCell, c.state === 'below' && outline]}
              >
                {c.state === 'reached' && level > 0 && (
                  <View
                    style={[
                      StyleSheet.absoluteFill,
                      styles.shade,
                      shade(level as 1 | 2 | 3),
                    ]}
                  />
                )}
                {c.state !== 'future' && (
                  <Text
                    variant="label"
                    weight={c.today ? '700' : undefined}
                    color={
                      level === 3
                        ? 'on-primary'
                        : c.state === 'reached'
                          ? 'text-primary'
                          : 'text-tertiary'
                    }
                    maxFontSizeMultiplier={fontScale.narrowLabel}
                  >
                    {c.day}
                  </Text>
                )}
                {/* Drawn on top so the thick border doesn't widen the cell. */}
                {c.today && (
                  <View
                    style={[
                      styles.todayRing,
                      { borderColor: colors['text-primary'] },
                    ]}
                  />
                )}
              </View>
            );
          })}
        </View>
      ))}
      {/* Legend for the grid. */}
      <View style={styles.legend}>
        <View style={[styles.legendCell, outline]} />
        <Text variant="label" color="text-secondary">
          {t('study.stats.legendBelow')}
        </Text>
        <Text
          variant="label"
          color="text-secondary"
          style={{ marginLeft: space[3] }}
        >
          {t('study.stats.legendLess')}
        </Text>
        {([1, 2, 3] as const).map((l) => (
          <View key={l} style={[styles.legendCell, styles.shade, shade(l)]} />
        ))}
        <Text variant="label" color="text-secondary">
          {t('study.stats.legendMore')}
        </Text>
      </View>
    </View>
  );
}

function rowTitle(t: T, row: StudySessionRow) {
  if (row.kind === 'solo' || !row.room) return t('study.solo');
  const { access, channel_name, server_name } = row.room;
  if (access === 'visible') return `${channel_name} · ${server_name}`;
  if (access === 'gone') return t('study.stats.gone');
  return t(`study.stats.${access}`, { server: server_name });
}

function History({
  history,
  stats,
  view,
  online,
}: {
  history: ReturnType<typeof useSessionHistory>;
  stats: StudyStatsResponse | undefined;
  view: StatsView;
  online: boolean;
}) {
  const { t } = useTranslation();
  const live = useLiveFocusSeconds();
  const names = weekdays(t);
  const rows = history.data?.pages.flatMap((p) => p.study_sessions) ?? [];
  let body: ReactNode;
  if (history.isError && !rows.length)
    body = (
      <View style={styles.historyError}>
        <Text color="text-secondary">{t('study.stats.historyError')}</Text>
        <Button
          variant="text"
          size="S"
          label={t('study.stats.retry')}
          onPress={() => void history.refetch()}
        />
      </View>
    );
  // A period whose numbers are cached but whose history never loaded: not "no sessions".
  else if (history.isPending && !online)
    body = <Text color="text-secondary">{t('study.stats.offline')}</Text>;
  else if (!stats || history.isPending) body = <SkeletonRows />;
  else if (!rows.length)
    body = <Text color="text-secondary">{t('study.stats.historyEmpty')}</Text>;
  else
    body = (
      <>
        {rows.map((row) => {
          const l = sessionLine(row, stats.timezone, stats.today, stats.to);
          const running = !row.ended_at;
          const seconds =
            row.focused_seconds + (running && row.kind === 'solo' ? live : 0);
          const line = [
            `${names[l.weekday]} ${l.date}`,
            `${l.start} – ${l.end ?? t('study.stats.now')}${
              l.endWeekday === null ? '' : ` (${names[l.endWeekday]})`
            }`,
            l.joins > 1 && t('study.stats.joins', { count: l.joins }),
            l.laterMinutes > 0 &&
              t(`study.stats.later.${view}`, {
                d: minutesText(t, l.laterMinutes),
              }),
          ]
            .filter(Boolean)
            .join(' · ');
          return (
            <SessionRow
              key={row.id}
              kind={row.kind}
              title={rowTitle(t, row)}
              line={line}
              minutes={sessionSecondsText(t, seconds)}
              running={running ? t('study.stats.running') : undefined}
            />
          );
        })}
        {history.isFetchingNextPage && <SkeletonRows />}
        {history.isFetchNextPageError && (
          <View style={styles.historyError}>
            <Text color="text-secondary">{t('study.stats.historyError')}</Text>
            <Button
              variant="text"
              size="S"
              label={t('study.stats.retry')}
              onPress={() => void history.fetchNextPage()}
            />
          </View>
        )}
      </>
    );
  return (
    <View style={styles.group}>
      <Text variant="label" color="text-secondary">
        {t('study.stats.history')}
      </Text>
      {body}
    </View>
  );
}

const SkeletonRows = () => (
  <View style={styles.group}>
    <Skeleton width="100%" height={size.settingsRow} />
    <Skeleton width="100%" height={size.settingsRow} />
  </View>
);

const GRID_GAP = 6;
const styles = StyleSheet.create({
  screen: { flex: 1 },

  content: {
    paddingTop: space[2],
    paddingHorizontal: space[3],
    paddingBottom: space[3],
    gap: space[3],
  },
  block: {
    borderWidth: size.hairline,
    borderRadius: radius.button,
    padding: space[3],
    gap: space[3],
  },
  picker: { flexDirection: 'row', alignItems: 'center' },
  pickerLabel: { flex: 1, textAlign: 'center' },
  group: { gap: space[2] },
  milestone: { alignItems: 'center', gap: space[2] },
  streak: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  // Frame S-STUDY-03 › Four weeks.
  grid: { gap: GRID_GAP },
  gridRow: { flexDirection: 'row', gap: GRID_GAP },
  gridCell: {
    flex: 1,
    height: 28,
    borderRadius: radius.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shade: { borderRadius: radius.input },
  gridHead: { flex: 1, textAlign: 'center' },
  todayRing: {
    ...StyleSheet.absoluteFill,
    borderWidth: size.strokeThick,
    borderRadius: radius.input,
  },
  legend: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  legendCell: { width: 16, height: 12, borderRadius: radius.input },
  historyError: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
});

import { AlarmClock, Calendar } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { openAndroidPicker } from '../../../data/pickers';
import { localTime } from '../../../domain/study/stats';
import {
  DEFAULT_DUE_TIME,
  quickDays,
  whenOf,
  zonedMoment,
  type DueDraft,
} from '../../../domain/tasks/taskDates';
import { space } from '../../../shared/theme';
import { Button } from '../../../shared/ui/Button';
import { ChipGroup, FilterChip } from '../../../shared/ui/FilterChip';
import { PlainSheet } from '../../../shared/ui/Overlay';
import { SettingsRow } from '../../../shared/ui/SettingsRow';
import { Text } from '../../../shared/ui/Text';
import { dayText } from '../taskText';

const MONDAY = 1; // S-TASK-03 `date-picker`: weeks start on Monday

// S-TASK-03 `deadline-sheet`, `date-picker`, `time-picker` (DEC-42): quick chips, Ngày and Giờ
// (the Android dialogs), "Bỏ hạn" · "Xong". A chip lights when the day picked is its day (chốt
// #32); a chip keeps the time already picked (23:59 by default).
export function DeadlineSheet({
  visible,
  due,
  now,
  timeZone,
  onDone,
  onDismiss,
}: {
  visible: boolean;
  due: DueDraft | null;
  now: number;
  timeZone: string;
  onDone: (due: DueDraft | null) => void;
  onDismiss: () => void;
}) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<DueDraft | null>(due);
  const [shown, setShown] = useState(visible);
  if (visible !== shown) {
    setShown(visible);
    if (visible) setDraft(due);
  }
  const days = quickDays(now, timeZone);
  const time = draft?.time ?? DEFAULT_DUE_TIME;
  const pickDay = (date: string) => setDraft({ date, time });
  const moment = (d: DueDraft | null) =>
    new Date(
      d
        ? zonedMoment(d.date, d.time, timeZone)
        : zonedMoment(days.today, time, timeZone),
    );
  const openDate = () =>
    openAndroidPicker({
      mode: 'date',
      value: moment(draft),
      // Days gone by are greyed out (spec `date-picker`).
      minimumDate: new Date(zonedMoment(days.today, '00:00', timeZone)),
      firstDayOfWeek: MONDAY,
      timeZoneName: timeZone,
      onChange: (e, picked) => {
        if (e.type === 'set' && picked)
          pickDay(localTime(picked.toISOString(), timeZone).date);
      },
    });
  const openTime = () =>
    openAndroidPicker({
      mode: 'time',
      value: moment(draft ?? { date: days.today, time }),
      is24Hour: true,
      timeZoneName: timeZone,
      onChange: (e, picked) => {
        if (e.type === 'set' && picked)
          setDraft({
            date: draft?.date ?? days.today,
            time: localTime(picked.toISOString(), timeZone).time,
          });
      },
    });
  const quick = [
    { label: t('tasks.sheetToday'), date: days.today },
    { label: t('tasks.sheetTomorrow'), date: days.tomorrow },
    { label: t('tasks.sheetFriday'), date: days.friday },
  ];
  const onQuick = quick.some((c) => c.date === draft?.date);
  const dayValue = draft
    ? dayText(t, whenOf(moment(draft).toISOString(), now, timeZone).day)
    : t('tasks.dueNone');
  return (
    <PlainSheet visible={visible} onDismiss={onDismiss}>
      <View style={styles.body}>
        <Text variant="title-2" accessibilityRole="header">
          {t('tasks.due')}
        </Text>
        <ChipGroup>
          {quick.map((c) => (
            <FilterChip
              key={c.label}
              label={c.label}
              selected={draft?.date === c.date}
              onPress={() => pickDay(c.date)}
            />
          ))}
          <FilterChip
            label={t('tasks.sheetPick')}
            selected={!!draft && !onQuick}
            onPress={openDate}
          />
        </ChipGroup>
        <View>
          <SettingsRow
            icon={Calendar}
            label={t('tasks.sheetDate')}
            value={dayValue}
            chevron
            onPress={openDate}
          />
          <SettingsRow
            icon={AlarmClock}
            label={t('tasks.sheetTime')}
            value={time}
            chevron
            onPress={openTime}
          />
        </View>
        <View style={styles.footer}>
          {/* Nothing to clear before a day is set. */}
          {(due || draft) && (
            <Button
              variant="text"
              label={t('tasks.clearDue')}
              style={styles.clear}
              onPress={() => onDone(null)}
            />
          )}
          <Button label={t('tasks.done')} onPress={() => onDone(draft)} />
        </View>
      </View>
    </PlainSheet>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: space[3],
    paddingBottom: space[3],
    gap: space[3],
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  clear: { marginRight: 'auto' },
});

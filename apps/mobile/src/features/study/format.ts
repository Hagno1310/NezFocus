import type { CycleConfig, FocusPhase, RoomTimer } from '@nezfocus/shared';
import type { TFunction } from 'i18next';

const pad = (n: number) => String(n).padStart(2, '0');

// Clock time on the phone, as the status bar shows it.
export const hhmm = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

export const cycleText = (c: CycleConfig) =>
  `${c.focus_min}/${c.short_break_min}`;

// REQ-STUDY-17 text rules ("45 phút", "1 giờ", "4 giờ 35 phút"), as shared formatMinutes but translated.
export const minutesText = (t: TFunction, minutes: number) => {
  const hours = Math.floor(minutes / 60);
  if (!hours) return t('study.durationMinutes', { minutes });
  return minutes % 60
    ? t('study.duration', { hours, minutes: minutes % 60 })
    : t('study.durationHours', { hours });
};

// "Từ trước tới nay": from 10 hours on, whole hours only.
export const allTimeText = (t: TFunction, minutes: number) =>
  minutes >= 600
    ? t('study.durationHours', { hours: Math.floor(minutes / 60) })
    : minutesText(t, minutes);

// History rows: 1–59 seconds read "dưới 1 phút".
export const sessionSecondsText = (t: TFunction, seconds: number) =>
  seconds > 0 && seconds < 60
    ? t('study.underMinute')
    : minutesText(t, Math.floor(seconds / 60));

export const weekdays = (t: TFunction) => t('study.weekdays').split(' ');
export const weekdaysLong = (t: TFunction) =>
  t('study.weekdaysLong').split('|');

// C-16 `list`, split like board PB label · PB time · PB unit: only `time` is set in Unbounded.
export type PhaseText = { label: string; time?: string; unit?: string };

export const phaseTextString = ({ label, time, unit }: PhaseText) =>
  [label, time, unit].filter(Boolean).join(' ');

// C-16 `list`: minutes only; under a minute reads "còn dưới 1 phút".
export function listPhaseText(
  t: TFunction,
  phase: FocusPhase | 'waiting',
  remainingMs: number,
): PhaseText {
  const minutes = Math.floor(remainingMs / 60_000);
  if (phase === 'waiting')
    return {
      label: t('study.home.waitingLabel'),
      time: String(minutes),
      unit: t('study.home.waitingUnit'),
    };
  const name = t(`study.phase.${phase}`);
  return {
    label: minutes
      ? t('study.home.leftLabel', { phase: name })
      : t('study.home.leftUnderLabel', { phase: name }),
    time: String(minutes || 1),
    unit: t('study.home.leftUnit'),
  };
}

// C-16 `list` for a room (C-05 `focus-running`, S-STUDY-01).
export function roomListLabel(t: TFunction, timer: RoomTimer): PhaseText {
  if (timer.status === 'paused') return { label: t('study.phase.pausedShort') };
  return listPhaseText(t, timer.phase, timer.remainingMs);
}

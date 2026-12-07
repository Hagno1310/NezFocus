import { callDuration, type MessageResponse } from '@nezfocus/shared';
import type { TFunction } from 'i18next';
import { currentLanguage } from '../../shared/i18n';
import type { LastActive } from '../../domain/account/sessions';
import type { DayLabel } from '../../domain/messages/chatRows';

// Divider/date: "Hôm nay" · "Hôm qua" · "Thứ Năm, 15/10/2026".
export const dayText = (t: TFunction, d: DayLabel) =>
  d.kind === 'today'
    ? t('chat.today')
    : d.kind === 'yesterday'
      ? t('chat.yesterday')
      : t('chat.dayDate', {
          weekday: t('chat.weekdays').split('|')[d.weekday],
          date: d.date,
        });

// C-10 Giờ ở đầu tin: "20:02" · "Hôm qua 20:00" · "16/10/2026 20:00".
export const timeText = (t: TFunction, at: LastActive, spoken = false) =>
  at.kind === 'today'
    ? at.time
    : at.kind === 'yesterday'
      ? t(spoken ? 'chat.a11yTimeYesterday' : 'chat.timeYesterday', {
          time: at.time,
        })
      : t('chat.timeDate', { date: at.date, time: at.time });

// Chốt 07/12/2026: a row's time is HH:mm only; the day divider above already says the day
// (spoken labels keep the full timeText, a screen reader does not see the divider).
export const rowTime = (at: LastActive) => at.time;

// S-HOME-08: what a Room Session's line says, from its system_data (CR-24): "25/5" and
// "1 giờ 40 phút" (said like a call's length).
export const sessionValues = (
  m: Extract<
    MessageResponse,
    { type: 'focus_session_start' | 'focus_session_end' }
  >,
) => ({
  cycle:
    m.type === 'focus_session_start'
      ? `${m.system_data.cycle_config.focus_min}/${m.system_data.cycle_config.short_break_min}`
      : '',
  duration:
    m.type === 'focus_session_end'
      ? callDuration(m.system_data.duration_minutes * 60, currentLanguage())
      : '',
});

import type { TFunction } from 'i18next';

const KEY = {
  'to-break': 'study.alerts.toBreak',
  'to-long-break': 'study.alerts.toLongBreak',
  'to-focus': 'study.alerts.toFocus',
  'solo-waiting': 'study.alerts.waiting',
} as const;

// S-ROOM-07: the body of a phase notification, Solo or Room Session.
export const alertBody = (
  t: TFunction,
  a: { kind: keyof typeof KEY; minutes?: number },
) => t(KEY[a.kind], { minutes: a.minutes });

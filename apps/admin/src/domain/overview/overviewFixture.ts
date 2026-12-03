import {
  addDays,
  type AdminKpi,
  type AdminOverview,
  type AdminOverviewPoint,
  type AdminOverviewRange,
} from '@nezfocus/shared';

// Thế giới A of spec W3 at 22:10 on Monday 19/10/2026: the 30-day table, the week table and the
// KPI, for tests and VITE_FAKE=admin-overview.

// [active, new, room minutes, solo minutes] from 20/09 to 19/10/2026.
const DAYS: [number, number, number, number][] = [
  [96, 1, 1820, 1140],
  [88, 0, 1540, 1060],
  [91, 1, 1610, 1020],
  [85, 0, 1480, 990],
  [90, 0, 1570, 1050],
  [82, 0, 1390, 960],
  [79, 0, 1260, 930],
  [98, 0, 1880, 1170],
  [93, 0, 1700, 1090],
  [95, 0, 1730, 1110],
  [92, 0, 1650, 1080],
  [97, 0, 1790, 1120],
  [94, 0, 1720, 1060],
  [88, 0, 1530, 1010],
  [105, 0, 2060, 1230],
  [101, 0, 1950, 1190],
  [104, 0, 2010, 1210],
  [99, 0, 1880, 1150],
  [106, 0, 2090, 1240],
  [102, 0, 1960, 1170],
  [96, 0, 1780, 1100],
  [117, 0, 2380, 1360],
  [112, 1, 2250, 1300],
  [118, 1, 2420, 1380],
  [115, 1, 2330, 1340],
  [121, 2, 2510, 1410],
  [119, 2, 2460, 1390],
  [113, 2, 2290, 1320],
  [138, 2, 2940, 1560],
  [129, 3, 2610, 1430],
];

// The 13 weeks of 90 days, the oldest 22/07 – 27/07 (6 days).
const WEEKS: [number, number, number, number][] = [
  [139, 0, 7650, 5380],
  [151, 0, 9120, 6400],
  [147, 0, 8810, 6240],
  [143, 0, 8540, 6080],
  [146, 0, 8700, 6150],
  [149, 0, 8960, 6300],
  [154, 9, 9420, 6510],
  [160, 4, 9880, 6720],
  [168, 3, 10450, 7020],
  [171, 1, 10890, 7210],
  [182, 0, 12430, 7800],
  [198, 1, 14350, 8530],
  [214, 13, 17560, 9830],
];

const TODAY = '2026-10-19';

const point = (
  from: string,
  to: string,
  [active_users, new_users, room_minutes, solo_minutes]: [
    number,
    number,
    number,
    number,
  ],
): AdminOverviewPoint => ({
  from,
  to,
  new_users,
  active_users,
  room_minutes,
  solo_minutes,
});

const kpi = (
  key: AdminKpi['key'],
  numerator: number,
  denominator: number,
  target: number | null,
  value = denominator ? numerator / denominator : null,
): AdminKpi => ({
  key,
  numerator,
  denominator,
  value,
  target,
  insufficient: denominator === 0,
});

const KPI: AdminKpi[] = [
  kpi('account_completion', 16, 18, 0.7),
  kpi('activation', 10, 16, 0.5),
  kpi('weekly_minutes', 2272, 16, 120, 142),
  kpi('d7_retention', 1, 2, 0.25),
  kpi('streak3', 3, 16, 0.2),
  kpi('group_ratio', 1390, 2272, null),
  kpi('task_completion', 7, 11, null),
];

// Distinct people over 7 / 30 / 90 days (not a sum of the columns).
const ACTIVE = { '7d': 214, '30d': 386, '90d': 547 } as const;

export function worldOverview(range: AdminOverviewRange): AdminOverview {
  const points =
    range === '90d'
      ? WEEKS.map((w, i) =>
          point(
            i === 0 ? addDays(TODAY, -89) : addDays(TODAY, -6 - 7 * (12 - i)),
            addDays(TODAY, -7 * (12 - i)),
            w,
          ),
        )
      : DAYS.slice(range === '7d' ? -7 : 0).map((d, i, all) => {
          const day = addDays(TODAY, i - all.length + 1);
          return point(day, day, d);
        });
  const sum = (f: (p: AdminOverviewPoint) => number) =>
    points.reduce((n, p) => n + f(p), 0);
  return {
    computed_at: '2026-10-19T15:10:00.000Z',
    today: TODAY,
    range,
    from: points[0]!.from,
    to: TODAY,
    bucket: range === '90d' ? 'week' : 'day',
    cards: {
      new_users_today: 3,
      new_users: sum((p) => p.new_users),
      active_users: ACTIVE[range],
      focused_minutes: sum((p) => p.room_minutes + p.solo_minutes),
      needs_admin: 9,
      open_all: 12,
    },
    points,
    kpi: {
      cohort: { size: 16, from: addDays(TODAY, -29), to: TODAY },
      items: KPI,
    },
  };
}

export const WORLD_A = worldOverview('30d');

// Thế giới N (`early-days`): the web went live 3 days ago; nobody is past day 7 yet.
export function earlyDays(range: AdminOverviewRange): AdminOverview {
  const o = worldOverview(range);
  const live = addDays(TODAY, -2);
  const points = o.points.map((p) =>
    p.to < live
      ? {
          ...p,
          new_users: 0,
          active_users: 0,
          room_minutes: 0,
          solo_minutes: 0,
        }
      : p,
  );
  return {
    ...o,
    cards: {
      ...o.cards,
      new_users: points.reduce((n, p) => n + p.new_users, 0),
      active_users: Math.max(...points.map((p) => p.active_users)),
      focused_minutes: points.reduce(
        (n, p) => n + p.room_minutes + p.solo_minutes,
        0,
      ),
    },
    points,
    kpi: {
      ...o.kpi,
      items: o.kpi.items.map((k) =>
        k.key === 'd7_retention'
          ? {
              ...k,
              numerator: 0,
              denominator: 0,
              value: null,
              insufficient: true,
            }
          : k,
      ),
    },
  };
}

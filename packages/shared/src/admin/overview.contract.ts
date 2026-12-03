import { z } from 'zod';

// SRS 5.3 Admin, REQ-ADMIN-02 (W3 S-ADM-OVR-01). Cookie only, like every /admin/* route.
export const AdminOverviewRoutes = {
  // GET AdminOverviewQuery → AdminOverview · 40001 (another range)
  overview: '/admin/overview',
} as const;

export const AdminOverviewRange = z.enum(['7d', '30d', '90d']);
export type AdminOverviewRange = z.infer<typeof AdminOverviewRange>;

export const AdminOverviewQuery = z.object({
  range: AdminOverviewRange.default('30d'),
});
export type AdminOverviewQuery = z.input<typeof AdminOverviewQuery>;

// "YYYY-MM-DD", a day in Vietnam time.
const Day = z.iso.date();

// One column of the charts: a day, or a week when the range is 90 days (the oldest has 6 days).
export const AdminOverviewPoint = z.object({
  from: Day,
  to: Day,
  new_users: z.number().int().min(0),
  active_users: z.number().int().min(0), // distinct users over the column
  room_minutes: z.number().int().min(0),
  solo_minutes: z.number().int().min(0),
});
export type AdminOverviewPoint = z.infer<typeof AdminOverviewPoint>;

// SRS 2.7 as measured from the database (CR-29 B1–B6). No push opt-in, no crash-free.
export const AdminKpiKey = z.enum([
  'account_completion',
  'activation',
  'weekly_minutes',
  'd7_retention',
  'streak3',
  'group_ratio',
  'task_completion',
]);
export type AdminKpiKey = z.infer<typeof AdminKpiKey>;

// value: unrounded (a ratio 0–1, or minutes for weekly_minutes); compared with the target as is,
// equal meets it. target null = "Theo dõi". insufficient: a zero denominator, "Chưa đủ dữ liệu".
export const AdminKpi = z.object({
  key: AdminKpiKey,
  numerator: z.number().min(0),
  denominator: z.number().min(0),
  value: z.number().nullable(),
  target: z.number().nullable(),
  insufficient: z.boolean(),
});
export type AdminKpi = z.infer<typeof AdminKpi>;

export const AdminOverview = z.object({
  computed_at: z.iso.datetime(),
  today: Day, // the "hôm nay" of the cards: the day of this computation
  range: AdminOverviewRange,
  from: Day,
  to: Day,
  bucket: z.enum(['day', 'week']),
  cards: z.object({
    new_users_today: z.number().int().min(0),
    new_users: z.number().int().min(0), // over the range
    active_users: z.number().int().min(0), // distinct over the range
    focused_minutes: z.number().int().min(0), // the sum of the columns
    needs_admin: z.number().int().min(0), // the sidebar badge
    open_all: z.number().int().min(0),
  }),
  points: z.array(AdminOverviewPoint), // oldest first; a day without data is 0
  kpi: z.object({
    // The completed accounts created over the last 30 days, today included.
    cohort: z.object({ size: z.number().int().min(0), from: Day, to: Day }),
    items: z.array(AdminKpi),
  }),
});
export type AdminOverview = z.infer<typeof AdminOverview>;

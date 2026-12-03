import { Injectable } from '@nestjs/common';
import {
  addDays,
  localDateIn,
  type AdminKpi,
  type AdminKpiKey,
  type AdminOverview,
  type AdminOverviewPoint,
  type AdminOverviewRange,
} from '@nezfocus/shared';
import { Clock } from '../../../common/clock.js';
import { visibleStreak } from '../../study/streak.js';
import { ADMIN_TIMEZONE } from '../../users/activity-recorder.js';
import { AdminReportsService } from '../reports/admin-reports.service.js';
import { AdminOverviewRepository } from './admin-overview.repository.js';
import { columnOf, overviewWindow } from './overview-window.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const COHORT_DAYS = 30;

// SRS 2.7 targets; null = "Theo dõi". Compared unrounded, equal meets it (W3 edge case).
const TARGET: Record<AdminKpiKey, number | null> = {
  account_completion: 0.7,
  activation: 0.5,
  weekly_minutes: 120,
  d7_retention: 0.25,
  streak3: 0.2,
  group_ratio: null,
  task_completion: null,
};

export const kpiOf = (
  key: AdminKpiKey,
  numerator: number,
  denominator: number,
): AdminKpi => ({
  key,
  numerator,
  denominator,
  value: denominator > 0 ? numerator / denominator : null,
  target: TARGET[key],
  insufficient: denominator === 0,
});

const minutes = (seconds: number) => Math.floor(seconds / 60);

// REQ-ADMIN-02: cards, charts and KPI measured from the database, days in Vietnam time.
@Injectable()
export class AdminOverviewService {
  constructor(
    private readonly repo: AdminOverviewRepository,
    private readonly reports: AdminReportsService,
    private readonly clock: Clock,
  ) {}

  async overview(range: AdminOverviewRange): Promise<AdminOverview> {
    const now = this.clock.now();
    const today = localDateIn(now.getTime(), ADMIN_TIMEZONE);
    const w = overviewWindow(range, today);
    const at = (day: string) => columnOf(w.columns, day);
    const [created, active, seconds, counts, kpi] = await Promise.all([
      this.repo.newUsersByDay(w.from, w.to),
      this.repo.activeUsers(w.from, w.to, at),
      this.repo.secondsByDay(w.from, w.to),
      this.reports.counts(),
      this.kpis(now, today),
    ]);

    const newUsers = w.columns.map(() => 0);
    let newToday = 0;
    for (const r of created) {
      const i = at(r.day);
      if (i >= 0) newUsers[i]! += r.n;
      if (r.day === today) newToday = r.n;
    }
    const room = w.columns.map(() => 0);
    const solo = w.columns.map(() => 0);
    for (const r of seconds) {
      const i = at(r.day);
      if (i < 0) continue;
      room[i]! += r.room;
      solo[i]! += r.solo;
    }
    // Seconds add up per column, then round down to minutes; the card is the sum of the columns.
    const points: AdminOverviewPoint[] = w.columns.map((c, i) => ({
      from: c.from,
      to: c.to,
      new_users: newUsers[i]!,
      active_users: active.perColumn.get(i)?.size ?? 0,
      room_minutes: minutes(room[i]!),
      solo_minutes: minutes(solo[i]!),
    }));
    return {
      computed_at: now.toISOString(),
      today,
      range,
      from: w.from,
      to: w.to,
      bucket: w.bucket,
      cards: {
        new_users_today: newToday,
        new_users: points.reduce((n, p) => n + p.new_users, 0),
        active_users: active.total,
        focused_minutes: points.reduce(
          (n, p) => n + p.room_minutes + p.solo_minutes,
          0,
        ),
        needs_admin: counts.needs_admin,
        open_all: counts.open,
      },
      points,
      kpi: {
        cohort: {
          size: kpi.size,
          from: addDays(today, -(COHORT_DAYS - 1)),
          to: today,
        },
        items: kpi.list,
      },
    };
  }

  // SRS 2.7 on the completed accounts created over the last 30 days (CR-29 B1–B6).
  private async kpis(now: Date, today: string) {
    const from = addDays(today, -(COHORT_DAYS - 1));
    const weekFrom = addDays(today, -6);
    const grownUp = (createdAt: Date) =>
      now.getTime() - createdAt.getTime() >= DAY_MS;

    const [accounts, cohort] = await Promise.all([
      this.repo.accountsCreated(from, today),
      this.repo.cohort(from, today),
    ]);
    const window = { from, to: today };
    const [activated, days, week, tasks] = await Promise.all([
      this.repo.activated(window, new Date(now.getTime() - DAY_MS)),
      this.repo.activeDays(window, from, today),
      this.repo.cohortSeconds(window, weekFrom, today),
      this.repo.taskCompletion(window, now),
    ]);

    // AC4: accounts past their first 24 hours, or completed sooner.
    const judged = accounts.filter(
      (a) => a.completedAt !== null || grownUp(a.createdAt),
    );
    const inTime = judged.filter(
      (a) =>
        a.completedAt !== null &&
        a.completedAt.getTime() - a.createdAt.getTime() <= DAY_MS,
    );
    const activeOn = new Set(days.map((d) => `${d.userId}|${d.day}`));
    const activeThisWeek = new Set(
      days.filter((d) => d.day >= weekFrom).map((d) => d.userId),
    );
    const d7 = cohort.filter((u) => addDays(u.createdDay, 7) < today);
    // One "today" per time zone: an Intl formatter per user is seconds on a big cohort.
    const todays = new Map<string, string>();
    const todayIn = (tz: string) =>
      todays.get(tz) ?? todays.set(tz, localDateIn(now.getTime(), tz)).get(tz)!;
    const streaking = cohort.filter(
      (u) =>
        visibleStreak(
          { current: u.streak ?? 0, longest: 0, last: u.lastQualified },
          todayIn(u.timezone ?? ADMIN_TIMEZONE),
        ) >= 3,
    );
    const weekMinutes = minutes(week.room + week.solo);

    return {
      size: cohort.length,
      list: [
        kpiOf('account_completion', inTime.length, judged.length),
        kpiOf(
          'activation',
          activated.size,
          cohort.filter((u) => grownUp(u.createdAt)).length,
        ),
        kpiOf('weekly_minutes', weekMinutes, activeThisWeek.size),
        kpiOf(
          'd7_retention',
          d7.filter((u) => activeOn.has(`${u.id}|${addDays(u.createdDay, 7)}`))
            .length,
          d7.length,
        ),
        kpiOf('streak3', streaking.length, cohort.length),
        kpiOf('group_ratio', minutes(week.room), weekMinutes),
        kpiOf('task_completion', tasks.onTime, tasks.counted),
      ],
    };
  }
}

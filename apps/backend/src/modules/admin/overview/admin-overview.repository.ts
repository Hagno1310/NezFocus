import { Inject, Injectable } from '@nestjs/common';
import {
  and,
  between,
  count,
  eq,
  inArray,
  isNotNull,
  lte,
  sql,
} from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';
import { DB, type Db } from '../../../db/db.module.js';
import { focusSessionParticipations } from '../../study/focus.schema.js';
import { soloSessions } from '../../study/solo.schema.js';
import { dailyStudyStats, userStudyStreaks } from '../../study/study.schema.js';
import { tasks } from '../../study/tasks/tasks.schema.js';
import { userDailyActivity } from '../../users/activity.schema.js';
import { ADMIN_TIMEZONE } from '../../users/activity-recorder.js';
import { userSettings, users } from '../../users/users.schema.js';

const ACTIVATION_SECONDS = 15 * 60;
const DONE = 2; // tasks.status (8.4.4)

// The day of a moment in Vietnam time (REQ-ADMIN-02). The zone is inlined: as a bound parameter
// the GROUP BY copy no longer matches the SELECT one in Postgres' eyes.
const vnDate = (at: AnyPgColumn) =>
  sql<string>`(${at} at time zone '${sql.raw(ADMIN_TIMEZONE)}')::date`;
const asText = (d: ReturnType<typeof vnDate>) => sql<string>`${d}::text`;

// The KPI cohort over [from, to] (CR-29 B1), as a subquery: an id list could pass Postgres'
// 65 535 parameters.
export type CohortWindow = { from: string; to: string };

// REQ-ADMIN-02, SRS 2.7: read only. The study tables belong to the study module (P1-B3.2 #85).
@Injectable()
export class AdminOverviewRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  // CR-29 B1: completed accounts by the day they were created; purged ones still count.
  newUsersByDay(from: string, to: string) {
    const day = vnDate(users.createdAt);
    return this.db
      .select({ day: asText(day), n: count() })
      .from(users)
      .where(
        and(
          isNotNull(users.accountCompletedAt),
          sql`${day} between ${from} and ${to}`,
        ),
      )
      .groupBy(day);
  }

  // Distinct users per column and over the whole range.
  // ponytail: reads every (user, day) row of the range; a count per column in SQL scales further.
  async activeUsers(
    from: string,
    to: string,
    columnOf: (day: string) => number,
  ) {
    const rows = await this.db
      .select({
        day: sql<string>`${userDailyActivity.localDate}::text`,
        userId: userDailyActivity.userId,
      })
      .from(userDailyActivity)
      .where(between(userDailyActivity.localDate, from, to));
    const perColumn = new Map<number, Set<bigint>>();
    const all = new Set<bigint>();
    for (const r of rows) {
      const i = columnOf(r.day);
      if (i < 0) continue;
      const set = perColumn.get(i) ?? new Set<bigint>();
      set.add(r.userId);
      perColumn.set(i, set);
      all.add(r.userId);
    }
    return { perColumn, total: all.size };
  }

  // CR-29 B2: daily_study_stats.local_date is the user's own day, not re-cut to Vietnam time.
  // ponytail: a user in another time zone lands a few hours off; storing the moments would fix it.
  secondsByDay(from: string, to: string) {
    return this.db
      .select({
        day: sql<string>`${dailyStudyStats.localDate}::text`,
        room: sql<number>`sum(${dailyStudyStats.focusedSeconds} - ${dailyStudyStats.soloSeconds})`.mapWith(
          Number,
        ),
        solo: sql<number>`sum(${dailyStudyStats.soloSeconds})`.mapWith(Number),
      })
      .from(dailyStudyStats)
      .where(between(dailyStudyStats.localDate, from, to))
      .groupBy(dailyStudyStats.localDate);
  }

  // SRS 2.7 "Account completion": every account that entered a right code, completed or not.
  async accountsCreated(from: string, to: string) {
    const day = vnDate(users.createdAt);
    return this.db
      .select({
        createdAt: users.createdAt,
        completedAt: users.accountCompletedAt,
      })
      .from(users)
      .where(sql`${day} between ${from} and ${to}`);
  }

  // The KPI cohort: completed accounts created over the window (CR-29 B1).
  cohort(from: string, to: string) {
    const day = vnDate(users.createdAt);
    return this.db
      .select({
        id: users.id,
        createdAt: users.createdAt,
        createdDay: asText(day),
        timezone: userSettings.timezone,
        streak: userStudyStreaks.currentStreakDays,
        lastQualified: sql<
          string | null
        >`${userStudyStreaks.lastQualifiedDate}::text`,
      })
      .from(users)
      .leftJoin(userSettings, eq(userSettings.userId, users.id))
      .leftJoin(userStudyStreaks, eq(userStudyStreaks.userId, users.id))
      .where(
        and(
          isNotNull(users.accountCompletedAt),
          sql`${day} between ${from} and ${to}`,
        ),
      );
  }

  private cohortIds({ from, to }: CohortWindow) {
    const day = vnDate(users.createdAt);
    return this.db
      .select({ id: users.id })
      .from(users)
      .where(
        and(
          isNotNull(users.accountCompletedAt),
          sql`${day} between ${from} and ${to}`,
        ),
      );
  }

  // CR-29 B3: focused seconds of Solo Sessions and Room turns that began in the first 24 hours,
  // for the cohort's accounts created by `grownBy` (24 hours old).
  async activated(c: CohortWindow, grownBy: Date): Promise<Set<bigint>> {
    const ids = this.db
      .select({ id: users.id })
      .from(users)
      .where(
        and(
          inArray(users.id, this.cohortIds(c)),
          lte(users.createdAt, grownBy),
        ),
      );
    const first24h = (col: AnyPgColumn) =>
      sql`${col} >= ${users.createdAt} and ${col} < ${users.createdAt} + interval '24 hours'`;
    const [solo, room] = await Promise.all([
      this.db
        .select({
          userId: soloSessions.userId,
          s: sql<number>`sum(${soloSessions.focusedSeconds})`.mapWith(Number),
        })
        .from(soloSessions)
        .innerJoin(users, eq(users.id, soloSessions.userId))
        .where(
          and(
            inArray(soloSessions.userId, ids),
            first24h(soloSessions.startedAt),
          ),
        )
        .groupBy(soloSessions.userId),
      this.db
        .select({
          userId: focusSessionParticipations.userId,
          s: sql<number>`sum(${focusSessionParticipations.focusedSeconds})`.mapWith(
            Number,
          ),
        })
        .from(focusSessionParticipations)
        .innerJoin(users, eq(users.id, focusSessionParticipations.userId))
        .where(
          and(
            inArray(focusSessionParticipations.userId, ids),
            first24h(focusSessionParticipations.joinedAt),
          ),
        )
        .groupBy(focusSessionParticipations.userId),
    ]);
    const total = new Map<bigint, number>();
    for (const r of [...solo, ...room])
      total.set(r.userId, (total.get(r.userId) ?? 0) + r.s);
    return new Set(
      [...total].filter(([, s]) => s >= ACTIVATION_SECONDS).map(([id]) => id),
    );
  }

  // The cohort's study seconds over [from, to], split Room / Solo.
  async cohortSeconds(c: CohortWindow, from: string, to: string) {
    const ids = this.cohortIds(c);
    const [row] = await this.db
      .select({
        room: sql<number>`coalesce(sum(${dailyStudyStats.focusedSeconds} - ${dailyStudyStats.soloSeconds}), 0)`.mapWith(
          Number,
        ),
        solo: sql<number>`coalesce(sum(${dailyStudyStats.soloSeconds}), 0)`.mapWith(
          Number,
        ),
      })
      .from(dailyStudyStats)
      .where(
        and(
          inArray(dailyStudyStats.userId, ids),
          between(dailyStudyStats.localDate, from, to),
        ),
      );
    return row ?? { room: 0, solo: 0 };
  }

  // (user, day) rows of the cohort over [from, to].
  async activeDays(c: CohortWindow, from: string, to: string) {
    const ids = this.cohortIds(c);
    return this.db
      .select({
        userId: userDailyActivity.userId,
        day: sql<string>`${userDailyActivity.localDate}::text`,
      })
      .from(userDailyActivity)
      .where(
        and(
          inArray(userDailyActivity.userId, ids),
          between(userDailyActivity.localDate, from, to),
        ),
      );
  }

  // CR-29 B6: tasks with a due date by the cohort, done or past due; the done ones on time.
  async taskCompletion(c: CohortWindow, now: Date) {
    const ids = this.cohortIds(c);
    const [row] = await this.db
      .select({
        counted: count(),
        onTime:
          sql<number>`count(*) filter (where ${tasks.status} = ${DONE} and ${tasks.completedAt} <= ${tasks.dueAt})`.mapWith(
            Number,
          ),
      })
      .from(tasks)
      .where(
        and(
          inArray(tasks.createdBy, ids),
          isNotNull(tasks.dueAt),
          sql`${tasks.deletedAt} is null`,
          sql`(${tasks.status} = ${DONE} or ${tasks.dueAt} < ${now})`,
        ),
      );
    return { onTime: row?.onTime ?? 0, counted: row?.counted ?? 0 };
  }
}

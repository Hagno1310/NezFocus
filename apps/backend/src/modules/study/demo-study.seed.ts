import { addDays, localDateIn, QUALIFIED_DAY_MINUTES } from '@nezfocus/shared';
import { and, eq, gte, inArray, sql } from 'drizzle-orm';
import type { SeedContext } from '../../db/seed.js';
import { userDailyActivity } from '../users/activity.schema.js';
import { SAMPLE_USERS } from '../users/users.seed.js';
import { users } from '../users/users.schema.js';
import { soloSessions } from './solo.schema.js';
import { streakRun } from './streak.js';
import { dailyStudyStats, userStudyStreaks } from './study.schema.js';

const ZONE = 'Asia/Ho_Chi_Minh'; // UTC+7, no daylight saving

export type DemoDay = {
  date: string;
  focusedMin: number; // 0 = opened the app, did not study
  soloMin: number; // the Solo part of focusedMin
  forced: boolean; // must be a Qualified Day: the sign-up day, a regular's last week
};

// A forced day the live server already holds under 15 minutes (a short test session) gets the
// rest as one more Solo session, or a regular's streak breaks on it. Others stay as they are.
export const topUpSeconds = (day: DemoDay, storedSeconds: number) =>
  day.forced && storedSeconds < QUALIFIED_DAY_MINUTES * 60
    ? day.focusedMin * 60 - storedSeconds
    : 0;

// The demo's regulars: every day of the last week studied, so their streak shows on stage.
const REGULARS = new Set(['an.nguyen', 'binh.tran', 'chi.le']);

// mulberry32 on the username: the same history on every run and every server.
function randomFor(seed: string) {
  let a = [...seed].reduce(
    (h, c) => Math.imul(h ^ c.charCodeAt(0), 2654435761),
    7,
  );
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Days the user opened the app, from the sign-up day to yesterday; today is left to the live demo.
export function demoDays(
  username: string,
  createdDay: string,
  today: string,
): DemoDay[] {
  const rand = randomFor(username);
  const regular = REGULARS.has(username);
  const busy = regular ? 0.9 : 0.35 + rand() * 0.5;
  // Some leave after their first days, as real sign-ups do; D7 retention is not 100 %.
  const leavesAfter =
    !regular && rand() < 0.3 ? 2 + Math.floor(rand() * 4) : Infinity;
  const out: DemoDay[] = [];
  for (let d = createdDay, i = 0; d < today; d = addDays(d, 1), i++) {
    const lastWeek = d >= addDays(today, -7);
    const forced = i === 0 || (regular && lastWeek);
    if (!forced && (i > leavesAfter || rand() > busy)) continue;
    // REQ-STUDY-03: a regular's last week is all Qualified Days; others sometimes only peek.
    const floor = forced ? QUALIFIED_DAY_MINUTES + 10 : 0;
    const studied = forced || rand() < 0.85;
    const focusedMin = studied
      ? Math.max(floor, 5 + Math.floor(rand() * 85))
      : 0;
    // CR-29 B3: the first day is Solo, so the account counts as activated.
    const soloShare = i === 0 ? 1 : rand() < 0.5 ? 0 : rand();
    out.push({
      date: d,
      focusedMin,
      soloMin: Math.round(focusedMin * soloShare),
      forced,
    });
  }
  return out;
}

// P4-B2.4 #194: weeks of history up to yesterday, so Streak, Thống kê and the admin Overview have
// numbers on the demo server. Days already there (real use, or an earlier run) are left alone,
// except a forced day under 15 minutes (topUpSeconds). Run it again on the defence morning to
// fill the days since the last run.
export async function seedDemoStudy({ db, ids, now }: SeedContext) {
  const today = localDateIn(now.getTime(), ZONE);
  const people = await db
    .select({
      id: users.id,
      username: users.username,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(
      inArray(
        users.username,
        SAMPLE_USERS.map((u) => u.username),
      ),
    );
  let added = 0;
  let topped = 0;
  for (const p of people) {
    const createdDay = localDateIn(p.createdAt.getTime(), ZONE);
    const days = demoDays(p.username!, createdDay, today);
    if (!days.length) continue;
    await db.transaction(async (tx) => {
      await tx
        .insert(userDailyActivity)
        .values(days.map((d) => ({ userId: p.id, localDate: d.date })))
        .onConflictDoNothing();
      const studied = days.filter((d) => d.focusedMin > 0);
      const inserted = studied.length
        ? await tx
            .insert(dailyStudyStats)
            .values(
              studied.map((d) => ({
                userId: p.id,
                localDate: d.date,
                timezone: ZONE,
                focusedSeconds: d.focusedMin * 60,
                soloSeconds: d.soloMin * 60,
              })),
            )
            .onConflictDoNothing()
            .returning({ localDate: dailyStudyStats.localDate })
        : [];
      added += inserted.length;
      // The Solo part as one ended session that evening (the first day: right after sign-up).
      const fresh = new Set(inserted.map((r) => r.localDate));
      const solos = studied.filter((d) => d.soloMin > 0 && fresh.has(d.date));
      if (solos.length)
        await tx.insert(soloSessions).values(
          solos.map((d) => {
            const startedAt =
              d.date === createdDay
                ? new Date(p.createdAt.getTime() + 30 * 60_000)
                : new Date(`${d.date}T20:00:00+07:00`);
            return {
              id: ids.next(),
              userId: p.id,
              focusMin: 25,
              shortBreakMin: 5,
              status: 'ended',
              focusPhasesDone: Math.floor(d.soloMin / 25),
              phaseStartedAt: startedAt,
              startedAt,
              endedAt: new Date(startedAt.getTime() + d.soloMin * 72_000), // focus + breaks
              endReason: 'stopped',
              focusedSeconds: d.soloMin * 60,
              creditedDays: { [d.date]: d.soloMin * 60 },
            };
          }),
        );
      const stored = await tx
        .select({
          d: sql<string>`${dailyStudyStats.localDate}::text`,
          focused: dailyStudyStats.focusedSeconds,
        })
        .from(dailyStudyStats)
        .where(
          and(
            eq(dailyStudyStats.userId, p.id),
            inArray(
              dailyStudyStats.localDate,
              days.map((d) => d.date),
            ),
          ),
        );
      const storedOf = new Map(stored.map((r) => [r.d, r.focused]));
      for (const d of studied) {
        if (fresh.has(d.date)) continue;
        const extra = topUpSeconds(d, storedOf.get(d.date) ?? 0);
        if (!extra) continue;
        await tx
          .update(dailyStudyStats)
          .set({
            focusedSeconds: sql`${dailyStudyStats.focusedSeconds} + ${extra}`,
            soloSeconds: sql`${dailyStudyStats.soloSeconds} + ${extra}`,
          })
          .where(
            and(
              eq(dailyStudyStats.userId, p.id),
              eq(dailyStudyStats.localDate, d.date),
            ),
          );
        const startedAt = new Date(`${d.date}T21:30:00+07:00`);
        await tx.insert(soloSessions).values({
          id: ids.next(),
          userId: p.id,
          focusMin: 25,
          shortBreakMin: 5,
          status: 'ended',
          focusPhasesDone: Math.floor(extra / 1500),
          phaseStartedAt: startedAt,
          startedAt,
          endedAt: new Date(startedAt.getTime() + extra * 1200),
          endReason: 'stopped',
          focusedSeconds: extra,
          creditedDays: { [d.date]: extra },
        });
        topped++;
      }
      // REQ-STUDY-03: the streak from every stored day, the user's own included.
      const qualified = await tx
        .select({ d: sql<string>`${dailyStudyStats.localDate}::text` })
        .from(dailyStudyStats)
        .where(
          and(
            eq(dailyStudyStats.userId, p.id),
            gte(dailyStudyStats.focusedSeconds, QUALIFIED_DAY_MINUTES * 60),
          ),
        )
        .orderBy(dailyStudyStats.localDate);
      const run = streakRun(qualified.map((r) => r.d));
      const streak = {
        currentStreakDays: run.current,
        longestStreakDays: run.longest,
        lastQualifiedDate: run.last,
      };
      await tx
        .insert(userStudyStreaks)
        .values({ userId: p.id, ...streak })
        .onConflictDoUpdate({ target: userStudyStreaks.userId, set: streak });
    });
  }
  console.log(
    `study: ${added} demo days added, ${topped} topped up to 15 min, for ${people.length} accounts`,
  );
}

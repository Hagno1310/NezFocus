import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Password } from '@nezfocus/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import { SnowflakeGenerator } from '../common/snowflake.js';
import { seedAdmins } from '../modules/admin/admin.seed.js';
import { seedDms } from '../modules/channels/dm.seed.js';
import { seedFriends } from '../modules/friends/friends.seed.js';
import {
  seedMentions,
  seedMessages,
} from '../modules/messaging/messaging.seed.js';
import { seedNotifications } from '../modules/notifications/notifications.seed.js';
import { seedReports } from '../modules/safety/reports.seed.js';
import { seedServers } from '../modules/servers/servers.seed.js';
import { seedDemoStudy } from '../modules/study/demo-study.seed.js';
import { seedTasks } from '../modules/study/tasks/tasks.seed.js';
import {
  DEV_PASSWORD,
  SAMPLE_USERS,
  seedUsers,
  type SeedAccounts,
} from '../modules/users/users.seed.js';
import type { Db } from './db.module.js';
import * as schema from './schema.js';
import { demoShiftDays, fixed } from './fixture-time.js';
import type { SeedContext } from './seed.js';

// The dev seed's order, with the study history dated back from today instead of 04's fixed weeks.
const demoSeeds: ((ctx: SeedContext) => Promise<void>)[] = [
  seedUsers,
  seedServers,
  seedDemoStudy,
  seedTasks,
  seedMessages,
  seedMentions,
  seedFriends,
  seedDms,
  seedAdmins,
  seedReports,
  seedNotifications, // last: points at what the others made (#305)
];

// RFC 2606: example.com never takes mail, so a reset code asked for a demo account reaches nobody.
export const DEMO_EMAIL_DOMAIN = 'example.com';

// P4-B2.4 #194: the password comes from the operator, never from the repo (the dev one is public).
export function demoAccounts(
  password: string | undefined,
  now: Date,
): SeedAccounts {
  if (!password) throw new Error('seed-demo needs DEMO_PASSWORD');
  if (password === DEV_PASSWORD)
    throw new Error('DEMO_PASSWORD must not be the public dev password');
  if (!Password.safeParse(password).success)
    throw new Error('DEMO_PASSWORD breaks the sign-up password rules');
  // #305: all made the morning the oldest sample case happens (22/09 in the frames, 28 days back
  // here), so no one writes or is reported before their account exists. Still in the 30-day
  // KPI window (SRS 2.7) for a day after the run: seed again close to the demo.
  const first = fixed(demoShiftDays(now), '2026-09-22T09:00:00+07:00');
  const order = new Map(SAMPLE_USERS.map((u, i) => [u.username, i]));
  return {
    password,
    emailDomain: DEMO_EMAIL_DOMAIN,
    createdAt: (username) =>
      new Date(first.getTime() + (order.get(username) ?? 0) * 10 * 60_000),
  };
}

export async function runDemoSeeds(ctx: SeedContext) {
  for (const seed of demoSeeds) await seed(ctx);
}

const isEntry = () =>
  !!process.argv[1] &&
  realpathSync(process.argv[1]) ===
    realpathSync(fileURLToPath(import.meta.url));

// On the server: `dc exec -e DEMO_PASSWORD backend node dist/db/seed-demo.js` (docs/van-hanh.md).
if (isEntry()) {
  if (!process.env.DATABASE_URL)
    throw new Error('seed-demo needs DATABASE_URL');
  const now = new Date();
  const accounts = demoAccounts(process.env.DEMO_PASSWORD, now);
  const db = drizzle(process.env.DATABASE_URL, {
    schema,
    casing: 'snake_case',
  }) as Db;
  try {
    await runDemoSeeds({
      db,
      ids: new SnowflakeGenerator(Number(process.env.WORKER_ID ?? 0)),
      now,
      accounts,
      shiftDays: demoShiftDays(now),
    });
  } finally {
    await db.$client.end();
  }
}

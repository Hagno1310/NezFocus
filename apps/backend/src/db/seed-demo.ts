import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { addDays, localDateIn, Password } from '@nezfocus/shared';
import { drizzle } from 'drizzle-orm/node-postgres';
import { SnowflakeGenerator } from '../common/snowflake.js';
import { seedAdmins } from '../modules/admin/admin.seed.js';
import { seedDms } from '../modules/channels/dm.seed.js';
import { seedFriends } from '../modules/friends/friends.seed.js';
import { seedMessages } from '../modules/messaging/messaging.seed.js';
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
import type { SeedContext } from './seed.js';

// The dev seed's order, with the study history dated back from today instead of 04's fixed weeks.
const demoSeeds: ((ctx: SeedContext) => Promise<void>)[] = [
  seedUsers,
  seedServers,
  seedDemoStudy,
  seedTasks,
  seedMessages,
  seedFriends,
  seedDms,
  seedAdmins,
  seedReports,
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
  // Sign-ups spread over the KPI window (SRS 2.7, 30 days), oldest first, so D7 and activation have a cohort.
  const today = localDateIn(now.getTime(), 'Asia/Ho_Chi_Minh');
  const last = SAMPLE_USERS.length - 1;
  const daysAgo = new Map(
    SAMPLE_USERS.map((u, i) => [u.username, 29 - Math.round((i * 27) / last)]),
  );
  return {
    password,
    emailDomain: DEMO_EMAIL_DOMAIN,
    createdAt: (username) =>
      new Date(
        `${addDays(today, -(daysAgo.get(username) ?? 0))}T09:00:00+07:00`,
      ),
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
    });
  } finally {
    await db.$client.end();
  }
}

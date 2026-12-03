import { bigint, date, pgTable, primaryKey } from 'drizzle-orm/pg-core';
import { users } from './users.schema.js';

// SRS 8.2 `user_daily_activity` (REQ-ADMIN-02 "người hoạt động"): one row per user and day in
// Vietnam time, written on the first Gateway IDENTIFY or RESUME of that day (CR-29 A17).
export const userDailyActivity = pgTable(
  'user_daily_activity',
  {
    userId: bigint({ mode: 'bigint' })
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    localDate: date().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.localDate] })],
);

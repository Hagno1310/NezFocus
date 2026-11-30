import { sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  check,
  index,
  pgTable,
  primaryKey,
  timestamp,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/pg-core';
import { channels } from '../servers/servers.schema.js';
import { users } from '../users/users.schema.js';

const id = () => bigint({ mode: 'bigint' });

// SRS 8.2 call_sessions (8.4.1); end_reason: CR-28 #49.
export const callSessions = pgTable(
  'call_sessions',
  {
    id: id().primaryKey(),
    channelId: id()
      .notNull()
      .references(() => channels.id, { onDelete: 'cascade' }),
    initiatorId: id()
      .notNull()
      .references(() => users.id),
    hasVideo: boolean().notNull().default(false),
    status: varchar({ length: 10 }).notNull().default('ringing'),
    startedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    answeredAt: timestamp({ withTimezone: true }),
    endedAt: timestamp({ withTimezone: true }),
    endReason: varchar({ length: 16 }),
    livekitRoom: varchar({ length: 64 }).notNull(),
  },
  (t) => [
    uniqueIndex('uq_call_active_per_channel')
      .on(t.channelId)
      .where(sql`${t.status} IN ('ringing','active')`),
    check(
      'ck_call_sessions_status',
      sql`${t.status} IN ('ringing','active','ended','missed','declined','failed')`,
    ),
  ],
);

// SRS 8.2 call_participants: joined_at / left_at follow LiveKit (15 s media check, 30 s reconnect).
export const callParticipants = pgTable(
  'call_participants',
  {
    callId: id()
      .notNull()
      .references(() => callSessions.id, { onDelete: 'cascade' }),
    userId: id()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    joinedAt: timestamp({ withTimezone: true }),
    leftAt: timestamp({ withTimezone: true }),
    response: varchar({ length: 10 }), // accepted | declined | missed
  },
  (t) => [
    primaryKey({ columns: [t.callId, t.userId] }),
    index('idx_call_participants_user').on(t.userId),
  ],
);

export type CallRow = typeof callSessions.$inferSelect;

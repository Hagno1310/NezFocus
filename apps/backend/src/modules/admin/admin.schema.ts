import type { AdminSessionEndReason } from '@nezfocus/shared';
import {
  bigint,
  customType,
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core';

const id = () => bigint({ mode: 'bigint' });
const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType: () => 'bytea',
});

// SRS 8.2 (v1.10, CR-27): admin accounts live apart from user accounts; the CLI menu
// (SRS 4.11) creates them, nothing deletes them.
export const adminAccounts = pgTable('admin_accounts', {
  id: id().primaryKey(),
  email: varchar({ length: 255 }).notNull().unique(), // stored lowercase
  displayName: varchar({ length: 64 }).notNull(),
  passwordHash: varchar({ length: 255 }).notNull(), // Argon2id (DEC-16)
  disabledAt: timestamp({ withTimezone: true }),
  lastLoginAt: timestamp({ withTimezone: true }),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export type AdminRevokeReason = Exclude<AdminSessionEndReason, 'expired'>;

// SRS 8.2: only the SHA-256 of the cookie token is stored. `expired` is never stored, it is
// read from expires_at (12 hours, never extended).
export const adminSessions = pgTable(
  'admin_sessions',
  {
    tokenHash: bytea().primaryKey(),
    adminId: id()
      .notNull()
      .references(() => adminAccounts.id),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    revokedAt: timestamp({ withTimezone: true }),
    revokeReason: varchar({ length: 16 }).$type<AdminRevokeReason>(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('idx_admin_sessions_admin').on(t.adminId)],
);

export type PlatformAuditAction =
  | 'ADMIN_CREATE'
  | 'ADMIN_PASSWORD_SET'
  | 'ADMIN_RENAME'
  | 'ADMIN_DISABLE'
  | 'ADMIN_ENABLE';

// SRS 8.2 (REQ-ADMIN-06): append-only. A trigger in the migration refuses UPDATE / DELETE /
// TRUNCATE (the app's database role is the owner, so REVOKE alone would not hold).
// admin_id NULL = the CLI menu or the system.
export const platformAuditLogs = pgTable(
  'platform_audit_logs',
  {
    id: id().primaryKey(),
    adminId: id().references(() => adminAccounts.id),
    actionType: varchar({ length: 50 }).$type<PlatformAuditAction>().notNull(),
    targetType: varchar({ length: 10 })
      .$type<'message' | 'user' | 'server' | 'admin'>()
      .notNull(),
    targetId: id().notNull(),
    reportTargetId: id(),
    details: jsonb().$type<Record<string, unknown>>(), // never a password
    note: varchar({ length: 500 }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('idx_platform_audit_time').on(t.createdAt.desc()),
    index('idx_platform_audit_target').on(t.targetType, t.targetId),
  ],
);

export type AdminAccountRow = typeof adminAccounts.$inferSelect;
export type PlatformAuditRow = typeof platformAuditLogs.$inferInsert;

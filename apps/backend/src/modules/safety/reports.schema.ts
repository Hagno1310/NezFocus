import type {
  EvidenceMessage,
  ReportEvidence,
  ReportOutcome,
} from '@nezfocus/shared';
import { sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  timestamp,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/pg-core';

const id = () => bigint({ mode: 'bigint' });
const tz = () => timestamp({ withTimezone: true });
const among = (values: readonly string[]) =>
  sql.raw(values.map((v) => `'${v}'`).join(', '));

export const REPORT_TARGET_TYPES = ['message', 'user', 'server'] as const;
export const REPORT_STATUSES = ['open', 'actioned', 'dismissed'] as const;
export const REPORT_HANDLED_VIA = ['reports', 'channel', 'admin'] as const;
export const REPORT_REASONS = [
  'spam',
  'cheating',
  'harassment',
  'sensitive',
  'scam',
  'other',
  'offensive_profile',
  'impersonation',
] as const;

// SRS 8.2 report_targets (REQ-SAFE-01, CR-18 #4): one open row per message / profile / server
// gathers every pending report; one decision closes them all. No FK: evidence outlives its source.
export const reportTargets = pgTable(
  'report_targets',
  {
    id: id().primaryKey(),
    caseNo: integer().generatedAlwaysAsIdentity().unique(), // v1.10 (CR-27): "#57", admin only
    serverId: id(), // NULL ⇒ admin queue only (DM, server report, profile outside a server)
    targetType: varchar({ length: 10 }).notNull(),
    targetId: id().notNull(),
    channelId: id(), // message targets: its channel (visibility at read time, 8.5.2)
    // Whose message / profile; NULL for a server. Nobody sees a target about themselves (CR-28 #44a).
    subjectId: id(),
    adminOnly: boolean().notNull().default(false), // AC4, fixed at report time (CR-28 #44a)
    status: varchar({ length: 10 }).notNull().default('open'),
    firstReportedAt: tz().notNull().defaultNow(),
    handledBy: id(), // users.id; handled_via = admin ⇒ admin_accounts.id (v1.10)
    handledAt: tz(),
    handledVia: varchar({ length: 10 }),
    actions: jsonb().$type<ReportOutcome[]>(),
  },
  (t) => [
    uniqueIndex('uq_report_targets_open')
      .on(t.targetType, t.targetId)
      .where(sql`${t.status} = 'open'`),
    index('idx_report_targets_queue').on(
      t.serverId,
      t.status,
      t.firstReportedAt,
    ),
    // CR-28 #45f
    check(
      'report_targets_target_type',
      sql`${t.targetType} IN (${among(REPORT_TARGET_TYPES)})`,
    ),
    check(
      'report_targets_status',
      sql`${t.status} IN (${among(REPORT_STATUSES)})`,
    ),
    check(
      'report_targets_handled_via',
      sql`${t.handledVia} IN (${among(REPORT_HANDLED_VIA)})`,
    ),
    check(
      'report_targets_message_has_channel',
      sql`(${t.targetType} = 'message') = (${t.channelId} IS NOT NULL)`,
    ),
  ],
);

// What a report keeps of what it saw (REQ-SAFE-01): the API evidence without anything that
// depends on who reads it (image URLs go through the reading route, CR-28 #43e).
type StoredMessage = Omit<EvidenceMessage, 'attachments' | 'reported'> & {
  attachments: Omit<
    EvidenceMessage['attachments'][number],
    'url' | 'thumbnail_url'
  >[];
};
export type StoredEvidence =
  | (Omit<Extract<ReportEvidence, { kind: 'message' }>, 'messages'> & {
      message_id: string;
      messages: StoredMessage[];
    })
  | Exclude<ReportEvidence, { kind: 'message' }>;

// SRS 8.2 reports. reporter_id has no FK: a purged account keeps its id (CR-28 #45d).
export const reports = pgTable(
  'reports',
  {
    id: id().primaryKey(),
    reportTargetId: id()
      .notNull()
      .references(() => reportTargets.id),
    reporterId: id(),
    targetType: varchar({ length: 10 }).notNull(),
    targetId: id().notNull(),
    serverId: id(),
    reason: varchar({ length: 20 }).notNull(),
    description: varchar({ length: 500 }),
    evidence: jsonb().$type<StoredEvidence>().notNull(),
    // Images the evidence shows: the attachment sweep keeps them (CR-28 #43e, 8.6 one year).
    attachmentIds: id()
      .array()
      .notNull()
      .default(sql`'{}'`),
    createdAt: tz().notNull().defaultNow(),
  },
  (t) => [
    // CR-18 #9: a re-report of a pending target makes no new row.
    uniqueIndex('uq_reports_target_reporter').on(
      t.reportTargetId,
      t.reporterId,
    ),
    index('idx_reports_reporter_time').on(t.reporterId, t.createdAt),
    index('idx_reports_attachments').using('gin', t.attachmentIds),
    check(
      'reports_target_type',
      sql`${t.targetType} IN (${among(REPORT_TARGET_TYPES)})`,
    ),
    check('reports_reason', sql`${t.reason} IN (${among(REPORT_REASONS)})`),
  ],
);

export type ReportTargetRow = typeof reportTargets.$inferSelect;
export type ReportRow = typeof reports.$inferSelect;

import {
  ReportHandledVia,
  ReportReason,
  ReportTargetStatus,
  ReportTargetType,
  type EvidenceMessage,
  type ReportEvidence,
  type ReportOutcome,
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

// SRS 8.2, CR-18 #4: one open row gathers every pending report. No FK: evidence outlives its source.
export const reportTargets = pgTable(
  'report_targets',
  {
    id: id().primaryKey(),
    caseNo: integer().generatedAlwaysAsIdentity().unique(), // v1.10 (CR-27): "#57", admin only
    serverId: id(), // NULL ⇒ admin queue only (DM, server report, profile outside a server)
    targetType: varchar({ length: 10 }).$type<ReportTargetType>().notNull(),
    targetId: id().notNull(),
    channelId: id(), // message targets: its channel (visibility at read time, 8.5.2)
    // Whose message / profile; NULL for a server. Nobody sees a target about themselves (CR-28 #44a).
    subjectId: id(),
    adminOnly: boolean().notNull().default(false), // AC4, fixed at report time (CR-28 #44a)
    status: varchar({ length: 10 })
      .$type<ReportTargetStatus>()
      .notNull()
      .default('open'),
    firstReportedAt: tz().notNull().defaultNow(),
    handledBy: id(), // users.id; handled_via = admin ⇒ admin_accounts.id (v1.10)
    handledAt: tz(),
    handledVia: varchar({ length: 10 }).$type<ReportHandledVia>(),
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
    // CR-28 #45f: the values come from the shared contract.
    check(
      'report_targets_target_type',
      sql`${t.targetType} IN (${among(ReportTargetType.options)})`,
    ),
    check(
      'report_targets_status',
      sql`${t.status} IN (${among(ReportTargetStatus.options)})`,
    ),
    check(
      'report_targets_handled_via',
      sql`${t.handledVia} IN (${among(ReportHandledVia.options)})`,
    ),
    check(
      'report_targets_message_has_channel',
      sql`(${t.targetType} = 'message') = (${t.channelId} IS NOT NULL)`,
    ),
  ],
);

// Nothing that depends on the reader: image URLs go through the reading route (CR-28 #43e).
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
    targetType: varchar({ length: 10 }).$type<ReportTargetType>().notNull(),
    targetId: id().notNull(),
    serverId: id(),
    reason: varchar({ length: 20 }).$type<ReportReason>().notNull(),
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
      sql`${t.targetType} IN (${among(ReportTargetType.options)})`,
    ),
    check(
      'reports_reason',
      sql`${t.reason} IN (${among(ReportReason.options)})`,
    ),
  ],
);

export type ReportTargetRow = typeof reportTargets.$inferSelect;
export type ReportRow = typeof reports.$inferSelect;

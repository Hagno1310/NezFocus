import { sql } from 'drizzle-orm';
import {
  bigint,
  index,
  jsonb,
  pgTable,
  primaryKey,
  smallint,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core';
import { channels, servers } from '../../servers/servers.schema.js';
import { users } from '../../users/users.schema.js';

const id = () => bigint({ mode: 'bigint' });
const tz = (name?: string) =>
  name
    ? timestamp(name, { withTimezone: true })
    : timestamp({ withTimezone: true });

// SRS 8.2 tasks.status 0=todo, 1=doing, 2=done (8.4.4).
export const TaskStatusCode = { todo: 0, doing: 1, done: 2 } as const;
export const TASK_STATUSES = ['todo', 'doing', 'done'] as const;

// SRS 8.2 `tasks` (REQ-STUDY-06). title_search: normalizeTaskSearch(title), written with it.
export const tasks = pgTable(
  'tasks',
  {
    id: id().primaryKey(),
    channelId: id()
      .notNull()
      .references(() => channels.id, { onDelete: 'cascade' }),
    serverId: id()
      .notNull()
      .references(() => servers.id, { onDelete: 'cascade' }),
    title: varchar({ length: 200 }).notNull(),
    titleSearch: varchar({ length: 200 }).notNull(),
    description: varchar({ length: 2000 }),
    status: smallint().notNull().default(0),
    dueAt: tz(),
    reminded24hAt: tz('reminded_24h_at'),
    reminded2hAt: tz('reminded_2h_at'),
    createdBy: id()
      .notNull()
      .references(() => users.id),
    createdAt: tz().notNull().defaultNow(),
    updatedAt: tz().notNull().defaultNow(),
    completedAt: tz(), // set entering done, cleared leaving it (8.4.4)
    deletedAt: tz(),
  },
  (t) => [
    index('idx_tasks_channel')
      .on(t.channelId)
      .where(sql`${t.deletedAt} IS NULL`),
    // Việc cần làm: tasks I created that nobody took (REQ-STUDY-08).
    index('idx_tasks_creator_open')
      .on(t.createdBy)
      .where(sql`${t.deletedAt} IS NULL AND ${t.status} <> 2`),
    index('idx_tasks_reminder')
      .on(t.dueAt)
      .where(sql`${t.deletedAt} IS NULL AND ${t.status} <> 2`),
    // DEC-40 (CR-20 #9): the done group, 50 at a time by completed_at.
    index('idx_tasks_channel_done')
      .on(t.channelId, t.completedAt.desc())
      .where(sql`${t.status} = 2 AND ${t.deletedAt} IS NULL`),
    // CR-20 #8: title search without accents or case (pg_trgm, migration 0028).
    index('idx_tasks_title_trgm')
      .using('gin', sql`${t.titleSearch} gin_trgm_ops`)
      .where(sql`${t.deletedAt} IS NULL`),
  ],
);

// DEC-25: any number of assignees. added_by = user_id when they took it themselves.
export const taskAssignees = pgTable(
  'task_assignees',
  {
    taskId: id()
      .notNull()
      .references(() => tasks.id, { onDelete: 'cascade' }),
    userId: id()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    addedBy: id().references(() => users.id, { onDelete: 'set null' }),
    addedAt: tz().notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.taskId, t.userId] }),
    index('idx_task_assignees_user').on(t.userId), // Việc cần làm (REQ-STUDY-08)
  ],
);

export type TaskHistoryAction =
  | 'created'
  | 'title_changed'
  | 'description_changed'
  | 'due_changed'
  | 'assignee_added'
  | 'assignee_removed'
  | 'status_changed'
  | 'deleted';

// old / new: title, ISO deadline, status name, or { user_id, left_server? } for assignees.
export type TaskHistoryValue =
  string | null | { user_id: string; left_server?: boolean };

// SRS 8.2 `task_history` (REQ-STUDY-06): not the server audit log.
export const taskHistory = pgTable(
  'task_history',
  {
    id: id().primaryKey(),
    taskId: id()
      .notNull()
      .references(() => tasks.id, { onDelete: 'cascade' }),
    actorId: id().references(() => users.id, { onDelete: 'set null' }),
    action: varchar({ length: 20 }).$type<TaskHistoryAction>().notNull(),
    oldValue: jsonb().$type<TaskHistoryValue>(),
    newValue: jsonb().$type<TaskHistoryValue>(),
    createdAt: tz().notNull().defaultNow(),
  },
  (t) => [index('idx_task_history_task').on(t.taskId, t.id)],
);

export type TaskRow = typeof tasks.$inferSelect;
export type TaskAssigneeRow = typeof taskAssignees.$inferSelect;
export type TaskHistoryRow = typeof taskHistory.$inferSelect;

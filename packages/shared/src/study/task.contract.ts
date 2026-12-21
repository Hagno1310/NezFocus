import { z } from 'zod';
import { APP_LINK_ORIGIN } from '../app-link.js';
import { MessageAuthor } from '../messages/message.contract.js';
import { SnowflakeId } from '../snowflake.js';

// Paths are relative to /api/v1 (SRS 5.3 Task). Board off, or a task I cannot view: 40401.
export const TaskRoutes = {
  // REQ-STUDY-06 · GET → TaskBoardResponse (anyone who views the channel; S-SET-06 keeps its
  // `taskboard-off` line) · PATCH SetTaskBoardRequest → TaskBoardResponse, CHANNEL_UPDATE ·
  // 40001 (not a text channel), 40302 (MANAGE_CHANNELS), 40401
  board: '/channels/:id/task-board',
  // GET TaskListQuery → TaskListResponse · POST CreateTaskRequest → 201 Task · 40001,
  // 40016 (assignee cannot view the channel), 40017 (deadline passed), 40018 (500 open),
  // 40302 (CREATE_TASKS, board off: AC6), 40303 (assignee waits for deletion), 40401
  list: '/channels/:id/tasks',
  // GET → Task (CR-28 #50) · PATCH UpdateTaskRequest → Task · DELETE → 204 · 40001, 40017,
  // 40018 (reopening at 500 open), 40302 (edit / delete: creator or MANAGE_TASKS; status:
  // creator, an assignee or MANAGE_TASKS — AC4), 40401
  byId: '/tasks/:id',
  // PUT / DELETE → Task. userId `@me` = "Tôi làm" / "Rút khỏi việc này" (anyone who views the
  // channel). PUT someone: creator, MANAGE_TASKS or an assignee; DELETE someone: creator or
  // MANAGE_TASKS (AC9) · 40016, 40302, 40303, 40401
  assignee: '/tasks/:id/assignees/:userId',
  // GET TaskHistoryQuery → TaskHistoryEntry[] newest first · 40401
  history: '/tasks/:id/history',
  // REQ-STUDY-08 · GET MyTasksQuery → TaskListResponse: my tasks from every server
  mine: '/users/@me/tasks',
} as const;

export const TASK_TITLE_MAX = 200;
export const TASK_DESCRIPTION_MAX = 2000;
export const MAX_OPEN_TASKS_PER_CHANNEL = 500; // REQ-STUDY-06 (40018)
export const TASK_DONE_PAGE = 50; // DEC-40: the done group loads 50 at a time

// SRS 8.4.4: one shared status, changed freely between the three (DEC-41).
export const TaskStatus = z.enum(['todo', 'doing', 'done']);
export type TaskStatus = z.infer<typeof TaskStatus>;

// REQ-STUDY-06 v1.9: "Sao chép link việc"; the app opens it in place (CR-19).
export const taskLink = (taskId: string) =>
  `${APP_LINK_ORIGIN}/tasks/${taskId}`;

// Deleted account: id kept, the rest null ("Tài khoản đã bị xóa"), as MessageAuthor.
export const TaskCreator = MessageAuthor.extend({
  left_server: z.boolean(), // "Bình (đã rời server)"
});
export type TaskCreator = z.infer<typeof TaskCreator>;

export const TaskAssignee = MessageAuthor.extend({
  // REQ-STUDY-06: still an assignee without VIEW_CHANNEL, shown "mất quyền truy cập".
  can_view: z.boolean(),
  added_at: z.iso.datetime(), // reminder lines name people in this order
});
export type TaskAssignee = z.infer<typeof TaskAssignee>;

// The same for every viewer; what I may do the app reads from my permissions, creator and
// assignees. Names ride along for the rows of S-TASK-01 and the Kênh row of S-TASK-02.
export const Task = z.object({
  id: SnowflakeId,
  channel_id: SnowflakeId,
  channel_name: z.string(),
  server_id: SnowflakeId,
  server_name: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  status: TaskStatus,
  due_at: z.iso.datetime().nullable(),
  completed_at: z.iso.datetime().nullable(), // set entering done, cleared leaving it (8.4.4)
  creator: TaskCreator,
  assignees: z.array(TaskAssignee), // oldest added first
  created_at: z.iso.datetime(),
  updated_at: z.iso.datetime(),
});
export type Task = z.infer<typeof Task>;

const Title = z
  .string()
  .transform((s) => s.normalize('NFC').trim())
  .pipe(z.string().min(1).max(TASK_TITLE_MAX));
// Empty or blank = no description.
const Description = z
  .string()
  .transform((s) => s.normalize('NFC').trim() || null)
  .pipe(z.string().max(TASK_DESCRIPTION_MAX).nullable())
  .nullable();
// The app sets 23:59 when only a day is picked (DEC-42); a passed moment is 40017.
const DueAt = z.iso.datetime({ offset: true }).nullable();

export const SetTaskBoardRequest = z.object({ enabled: z.boolean() });
export type SetTaskBoardRequest = z.infer<typeof SetTaskBoardRequest>;

// REQ-STUDY-06 v1.9: "Đã tắt Task Board · {hidden_open_count} việc chưa xong đã ẩn", and the
// line under the switch until it is on again or none is left (S-SET-06 `taskboard-off`).
export const TaskBoardResponse = z.object({
  channel_id: SnowflakeId,
  enabled: z.boolean(),
  hidden_open_count: z.number().int().min(0), // 0 when turned on
});
export type TaskBoardResponse = z.infer<typeof TaskBoardResponse>;

export const CreateTaskRequest = z.object({
  title: Title,
  description: Description.default(null),
  due_at: DueAt.default(null),
  // Me among them = I took it myself: no task_assigned item for me (AC15).
  assignee_ids: z
    .array(SnowflakeId)
    .default([])
    .refine((ids) => new Set(ids).size === ids.length, 'duplicate assignee'),
});
export type CreateTaskRequest = z.infer<typeof CreateTaskRequest>;

// Status alone: creator, assignee or MANAGE_TASKS; anything else: creator or MANAGE_TASKS.
// "Hoàn tác" is just another status change (DEC-41).
export const UpdateTaskRequest = z
  .object({
    title: Title,
    description: Description,
    due_at: DueAt,
    status: TaskStatus,
  })
  .partial()
  .refine((b) => Object.keys(b).length > 0, 'nothing to change');
export type UpdateTaskRequest = z.infer<typeof UpdateTaskRequest>;

const Query = z
  .string()
  .transform((s) => s.trim() || undefined)
  .pipe(z.string().max(TASK_TITLE_MAX).optional());

// The done group's next page: next_cursor of the previous one (opaque).
const Cursor = z.string().min(1).max(64);

// REQ-STUDY-06 v1.9: q searches titles (no accents, no case), done ones included.
export const TaskListQuery = z.object({
  q: Query.optional(),
  cursor: Cursor.optional(),
});
export type TaskListQuery = z.infer<typeof TaskListQuery>;

export const MyTasksQuery = TaskListQuery.extend({
  server_id: SnowflakeId.optional(),
});
export type MyTasksQuery = z.infer<typeof MyTasksQuery>;

// open: every todo / doing task (the app groups them, task-groups.ts); empty on a cursor page.
// done: newest done first, TASK_DONE_PAGE at most; next_cursor null = no more.
// done_count: every done one matching (S-HOME-03 "XONG — 64").
export const TaskListResponse = z.object({
  open: z.array(Task),
  done: z.array(Task),
  done_count: z.number().int().min(0),
  next_cursor: Cursor.nullable(),
});
export type TaskListResponse = z.infer<typeof TaskListResponse>;

export const TaskHistoryQuery = z.object({
  before: SnowflakeId.optional(),
  limit: z
    .union([
      z.number(),
      z
        .string()
        .regex(/^\d{1,3}$/)
        .transform(Number),
    ])
    .pipe(z.number().int().min(1).max(100))
    .default(50),
});
export type TaskHistoryQuery = z.infer<typeof TaskHistoryQuery>;

// SRS 8.2 task_history.action. Wording: spec 05 › Chốt khi làm code.
const historyBase = {
  id: SnowflakeId,
  actor: MessageAuthor.nullable(),
  created_at: z.iso.datetime(),
};
export const TaskHistoryEntry = z.discriminatedUnion('action', [
  z.object({ ...historyBase, action: z.literal('created') }),
  z.object({
    ...historyBase,
    action: z.literal('title_changed'),
    old: z.string(),
    new: z.string(),
  }),
  z.object({ ...historyBase, action: z.literal('description_changed') }),
  z.object({
    ...historyBase,
    action: z.literal('due_changed'),
    old: z.iso.datetime().nullable(),
    new: z.iso.datetime().nullable(),
  }),
  z.object({
    ...historyBase,
    action: z.literal('status_changed'),
    old: TaskStatus,
    new: TaskStatus,
  }),
  // actor = user: "đã tự nhận việc".
  z.object({
    ...historyBase,
    action: z.literal('assignee_added'),
    user: MessageAuthor,
  }),
  // actor = user: "đã rút khỏi việc"; left_server: "{user} đã rời server" (CR-28 #50).
  z.object({
    ...historyBase,
    action: z.literal('assignee_removed'),
    user: MessageAuthor,
    left_server: z.boolean(),
  }),
  z.object({ ...historyBase, action: z.literal('deleted') }),
]);
export type TaskHistoryEntry = z.infer<typeof TaskHistoryEntry>;

export const TaskHistoryResponse = z.array(TaskHistoryEntry);
export type TaskHistoryResponse = z.infer<typeof TaskHistoryResponse>;

// TASK_UPDATE: who made the change, so the one removed sees "Bình đã gỡ bạn khỏi việc này".
export const TaskUpdateEvent = Task.extend({ updated_by: SnowflakeId });
export type TaskUpdateEvent = z.infer<typeof TaskUpdateEvent>;

// TASK_DELETE: S-TASK-02 open on it turns to "Việc này đã bị xóa".
export const TaskDeleted = z.object({
  id: SnowflakeId,
  channel_id: SnowflakeId,
  server_id: SnowflakeId,
  deleted_by: SnowflakeId,
});
export type TaskDeleted = z.infer<typeof TaskDeleted>;

import { z } from 'zod';
import { SnowflakeId } from '../snowflake.js';

// A task outside its Task Board: inbox items, the reminder line in the channel. Kept apart
// from task.contract so messages and notifications import it without a cycle.

// REQ-STUDY-06: reminders 24 hours and 2 hours before the deadline.
export const TaskReminderWindow = z.enum(['24h', '2h']);
export type TaskReminderWindow = z.infer<typeof TaskReminderWindow>;

const TaskSource = z.object({
  task_id: SnowflakeId,
  server_id: SnowflakeId,
  channel_id: SnowflakeId,
  title: z.string(), // at the time of the item; the task may be renamed or deleted since
});

// CR-28 #50: "{actor} giao cho bạn: {title}" · "Hạn {due_at}" as it was when assigned.
export const TaskAssignedData = TaskSource.extend({
  actor_id: SnowflakeId,
  due_at: z.iso.datetime().nullable(),
});
export type TaskAssignedData = z.infer<typeof TaskAssignedData>;

// "Còn 24 giờ tới hạn: {title}" · "Hạn dd/MM · HH:mm"; unassigned: sent to the creator
// because no assignee can view the channel ("Chưa có ai làm · Hạn …").
export const TaskReminderData = TaskSource.extend({
  due_at: z.iso.datetime(),
  window: TaskReminderWindow,
  unassigned: z.boolean(),
});
export type TaskReminderData = z.infer<typeof TaskReminderData>;

// To the creator when the last assignee is gone: "{actor} đã rời {server}" / "… đã rút khỏi việc".
export const TaskUnassignedData = TaskSource.extend({
  actor_id: SnowflakeId,
  reason: z.enum(['left_server', 'withdrew']),
});
export type TaskUnassignedData = z.infer<typeof TaskUnassignedData>;

// REQ-MSG-11 type 10 (SRS 8.2.1): "Còn 2 giờ tới hạn: {title} · bạn, Bình · Xem việc".
// user_ids: assignees who can view the channel, in the order they were added; none left:
// the creator. Plain names, never a mention. title: snapshot when sent, so the line still
// reads after the task is renamed or gone (chốt khi code P4-A1.1 #162).
export const TaskReminderSystemData = z.object({
  task_id: SnowflakeId,
  title: z.string(),
  window: TaskReminderWindow,
  user_ids: z.array(SnowflakeId),
});
export type TaskReminderSystemData = z.infer<typeof TaskReminderSystemData>;

import type {
  CreateTaskRequest,
  Task,
  TaskStatus,
  UpdateTaskRequest,
} from '@nezfocus/shared';

// The writes of SRS 5.3 Task the screens make; errors are ApiError.
export interface TaskWrites {
  create(channelId: string, body: CreateTaskRequest): Promise<Task>;
  update(taskId: string, body: UpdateTaskRequest): Promise<Task>;
  assign(taskId: string, userId: string): Promise<Task>;
  unassign(taskId: string, userId: string): Promise<Task>;
}

export const withStatus = (task: Task, status: TaskStatus): Task => ({
  ...task,
  status,
  // SRS 8.4.4: set entering done, cleared leaving it.
  completed_at:
    status === 'done'
      ? task.status === 'done'
        ? task.completed_at
        : new Date().toISOString()
      : null,
});

const moment = (iso: string | null | undefined) =>
  iso ? Date.parse(iso) : null;

// DEC-42: an overdue task keeps its old deadline while other fields change.
export const dueChanged = (old: Task | undefined, dueAt: string | null) =>
  !old || moment(dueAt) !== moment(old.due_at);

export type TaskForm = {
  title: string;
  description: string;
  due_at: string | null;
  assignee_ids: string[];
};

// S-TASK-03: create, or send only what changed, then the people added and removed.
export async function saveTask(
  repo: TaskWrites,
  channelId: string,
  old: Task | undefined,
  form: TaskForm,
): Promise<Task> {
  if (!old) return repo.create(channelId, form);
  const patch: UpdateTaskRequest = {
    ...(form.title !== old.title && { title: form.title }),
    ...(form.description.trim() !== (old.description ?? '') && {
      description: form.description,
    }),
    ...(dueChanged(old, form.due_at) && { due_at: form.due_at }),
  };
  let task = old;
  if (Object.keys(patch).length) task = await repo.update(old.id, patch);
  const before = old.assignees.map((a) => a.id);
  for (const id of form.assignee_ids.filter((x) => !before.includes(x)))
    task = await repo.assign(old.id, id);
  for (const id of before.filter((x) => !form.assignee_ids.includes(x)))
    task = await repo.unassign(old.id, id);
  return task;
}

// S-TASK-02 "Thêm người": only those not on the task yet; null when nobody is new.
export async function addAssignees(
  repo: TaskWrites,
  task: Task,
  ids: readonly string[],
): Promise<Task | null> {
  const fresh = ids.filter((id) => !task.assignees.some((a) => a.id === id));
  let saved: Task | null = null;
  for (const id of fresh) saved = await repo.assign(task.id, id);
  return saved;
}

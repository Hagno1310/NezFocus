// REQ-STUDY-06 › Quyền, SRS 8.4.4: what someone who can view the task may do to it. The backend
// enforces it, the app shows only what passes (S-TASK-02 › Checklist).
export type TaskActor = {
  isCreator: boolean;
  isAssignee: boolean;
  manageTasks: boolean; // MANAGE_TASKS in the channel
};

// Title, description, deadline, delete.
export const canEditTask = (a: TaskActor) => a.isCreator || a.manageTasks;

// AC4: creator, any assignee or MANAGE_TASKS.
export const canChangeStatus = (a: TaskActor) =>
  a.isCreator || a.isAssignee || a.manageTasks;

// "Tôi làm" / "Rút khỏi việc này" need only VIEW_CHANNEL; someone else is another matter.
export const canAddAssignee = (a: TaskActor, self: boolean) =>
  self || a.isCreator || a.manageTasks || a.isAssignee;

// AC9: an assignee cannot remove another one.
export const canRemoveAssignee = (a: TaskActor, self: boolean) =>
  self || a.isCreator || a.manageTasks;

import {
  Permission,
  canAddAssignee,
  canChangeStatus,
  canEditTask,
  canRemoveAssignee,
  hasPermission,
  type TaskActor,
  normalizeTaskSearch,
  type ServerMember,
} from '@nezfocus/shared';

// C-12 / S-TASK-03: the viewer always first.
export function meFirst<T extends { id: string }>(
  list: readonly T[],
  meId: string | null,
): T[] {
  const me = list.find((p) => p.id === meId);
  return me ? [me, ...list.filter((p) => p !== me)] : [...list];
}

// S-TASK-03 `assignee-picker`: who views the channel (the list is asked with channel_id), "Tôi"
// first, an account waiting for deletion hidden — its names read null (SRS 8.4.6, 40303).
export function pickableMembers(
  members: readonly ServerMember[],
  meId: string | null,
  query: string,
): ServerMember[] {
  const q = normalizeTaskSearch(query);
  const shown = members.filter(
    (m) =>
      m.user.username !== null &&
      (!q ||
        normalizeTaskSearch(m.user.display_name ?? '').includes(q) ||
        normalizeTaskSearch(m.user.username).includes(q)),
  );
  const me = shown.find((m) => m.user.id === meId);
  return me ? [me, ...shown.filter((m) => m !== me)] : shown;
}

// S-TASK-01/02 and the Task Board show only what REQ-STUDY-06 › Quyền allows (task-rules).
export function taskAbilities(
  task: { creator: { id: string }; assignees: readonly { id: string }[] },
  meId: string | null,
  channelPerms: bigint,
) {
  const assigned = task.assignees.some((a) => a.id === meId);
  const actor: TaskActor = {
    isCreator: task.creator.id === meId,
    isAssignee: assigned,
    manageTasks: hasPermission(channelPerms, Permission.MANAGE_TASKS),
  };
  return {
    status: canChangeStatus(actor),
    edit: canEditTask(actor),
    remove: canEditTask(actor),
    addPeople: canAddAssignee(actor, false),
    removePeople: canRemoveAssignee(actor, false),
    take: !assigned,
    leave: assigned,
  };
}

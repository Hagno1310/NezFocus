import {
  TaskStatus,
  type MessageAuthor,
  type Task,
  type TaskHistoryEntry,
} from '@nezfocus/shared';
import { avatarUrls } from '../../attachments/media.js';
import type { HistoryView, Person, TaskView } from './tasks.repository.js';
import type { TaskHistoryValue } from './tasks.schema.js';

const iso = (d: Date | null) => d?.toISOString() ?? null;

export const statusName = (code: number): TaskStatus =>
  TaskStatus.options[code]!;

const author = (p: Person): MessageAuthor => ({
  id: p.id.toString(),
  username: p.username,
  display_name: p.displayName,
  avatar: avatarUrls(p.avatarKey),
});

// canView: the assignees who still VIEW_CHANNEL (REQ-STUDY-06 "mất quyền truy cập").
export const toTask = (v: TaskView, canView: Set<bigint>): Task => ({
  id: v.task.id.toString(),
  channel_id: v.task.channelId.toString(),
  channel_name: v.channel.name ?? '',
  server_id: v.task.serverId.toString(),
  server_name: v.channel.serverName,
  title: v.task.title,
  description: v.task.description,
  status: statusName(v.task.status),
  due_at: iso(v.task.dueAt),
  completed_at: iso(v.task.completedAt),
  creator: { ...author(v.creator), left_server: !v.creator.isMember },
  assignees: v.assignees.map((a) => ({
    ...author(a),
    can_view: canView.has(a.id),
    added_at: a.addedAt.toISOString(),
  })),
  created_at: v.task.createdAt.toISOString(),
  updated_at: v.task.updatedAt.toISOString(),
});

// A person gone from the users table (never: accounts are kept as `deleted`) reads as one.
const orGone = (p: Person | null, id: bigint | null): MessageAuthor =>
  p
    ? author(p)
    : {
        id: (id ?? 0n).toString(),
        username: null,
        display_name: null,
        avatar: null,
      };

const valueUser = (v: TaskHistoryValue) =>
  v && typeof v === 'object' ? v : null;

export const toHistoryEntry = (h: HistoryView): TaskHistoryEntry => {
  const base = {
    id: h.id.toString(),
    actor: h.actor ? author(h.actor) : null,
    created_at: h.createdAt.toISOString(),
  };
  switch (h.action) {
    case 'title_changed':
      return {
        ...base,
        action: h.action,
        old: (h.oldValue as string | null) ?? '',
        new: (h.newValue as string | null) ?? '',
      };
    case 'due_changed':
      return {
        ...base,
        action: h.action,
        old: h.oldValue as string | null,
        new: h.newValue as string | null,
      };
    case 'status_changed':
      return {
        ...base,
        action: h.action,
        old: h.oldValue as TaskStatus,
        new: h.newValue as TaskStatus,
      };
    case 'assignee_added': {
      const v = valueUser(h.newValue);
      return {
        ...base,
        action: h.action,
        user: orGone(h.user, v ? BigInt(v.user_id) : null),
      };
    }
    case 'assignee_removed': {
      const v = valueUser(h.oldValue);
      return {
        ...base,
        action: h.action,
        user: orGone(h.user, v ? BigInt(v.user_id) : null),
        left_server: v?.left_server ?? false,
      };
    }
    default:
      return { ...base, action: h.action };
  }
};

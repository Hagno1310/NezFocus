import {
  Task,
  TaskBoardResponse,
  TaskHistoryResponse,
  TaskListResponse,
  TaskRoutes,
  type CreateTaskRequest,
  type MyTasksQuery,
  type TaskHistoryQuery,
  type TaskListQuery,
  type UpdateTaskRequest,
} from '@nezfocus/shared';
import { api } from '../api';

const at = (route: string, id: string) => route.replace(':id', id);
const query = (q: Record<string, string | undefined>) => {
  const parts = Object.entries(q)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(v!)}`);
  return parts.length ? `?${parts.join('&')}` : '';
};

// SRS 5.3 Task (REQ-STUDY-06): the Task Board of a channel and one task.
export const taskRepository = {
  board: async (channelId: string) =>
    TaskBoardResponse.parse(await api.request(at(TaskRoutes.board, channelId))),
  setBoard: async (channelId: string, enabled: boolean) =>
    TaskBoardResponse.parse(
      await api.request(at(TaskRoutes.board, channelId), {
        method: 'PATCH',
        body: { enabled },
      }),
    ),
  list: async (channelId: string, q: TaskListQuery) =>
    TaskListResponse.parse(
      await api.request(at(TaskRoutes.list, channelId) + query(q)),
    ),
  // REQ-STUDY-08 Việc cần làm: mine from every server.
  mine: async (q: MyTasksQuery) =>
    TaskListResponse.parse(await api.request(TaskRoutes.mine + query(q))),
  get: async (taskId: string) =>
    Task.parse(await api.request(at(TaskRoutes.byId, taskId))),
  create: async (channelId: string, body: CreateTaskRequest) =>
    Task.parse(
      await api.request(at(TaskRoutes.list, channelId), {
        method: 'POST',
        body,
      }),
    ),
  update: async (taskId: string, body: UpdateTaskRequest) =>
    Task.parse(
      await api.request(at(TaskRoutes.byId, taskId), { method: 'PATCH', body }),
    ),
  remove: (taskId: string) =>
    api.request<void>(at(TaskRoutes.byId, taskId), { method: 'DELETE' }),
  assign: async (taskId: string, userId: string) =>
    Task.parse(
      await api.request(
        at(TaskRoutes.assignee, taskId).replace(':userId', userId),
        { method: 'PUT' },
      ),
    ),
  // Newest first; `before` = the oldest id already shown.
  history: async (taskId: string, q: Partial<TaskHistoryQuery>) =>
    TaskHistoryResponse.parse(
      await api.request(
        at(TaskRoutes.history, taskId) +
          query({ before: q.before, limit: q.limit?.toString() }),
      ),
    ),
  unassign: async (taskId: string, userId: string) =>
    Task.parse(
      await api.request(
        at(TaskRoutes.assignee, taskId).replace(':userId', userId),
        { method: 'DELETE' },
      ),
    ),
};

import {
  matchesTaskSearch,
  type Task,
  type TaskListResponse,
  type TaskStatus,
} from '@nezfocus/shared';
import {
  useInfiniteQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query';
import { useEffect } from 'react';
import { taskRepository } from '../../../data/tasks';
import { onGatewayEvent } from '../../../domain/gateway/gatewayStore';

type Pages = InfiniteData<TaskListResponse, unknown>;

const boardRoot = (channelId: string) => ['tasks', 'board', channelId];
export const boardKey = (channelId: string, q: string) => [
  ...boardRoot(channelId),
  q,
];

const tasksOf = (data: Pages | undefined): Task[] => {
  if (!data) return [];
  const seen = new Set<string>();
  return data.pages
    .flatMap((p) => [...p.open, ...p.done])
    .filter((t) => !seen.has(t.id) && !!seen.add(t.id));
};

// S-HOME-03 `task-board` / `task-search`: open tasks and Xong 50 at a time (DEC-40), asked while
// the Việc segment shows. TASK_CREATE / UPDATE / DELETE of the channel ask again (realtime).
// Offline the search runs over what is saved for the whole board (spec 02 `offline`).
export function useBoardTasks(
  channelId: string,
  q: string,
  enabled: boolean,
  offline: boolean,
) {
  const client = useQueryClient();
  useEffect(
    () =>
      onGatewayEvent((e) => {
        if (
          (e.t === 'TASK_CREATE' ||
            e.t === 'TASK_UPDATE' ||
            e.t === 'TASK_DELETE') &&
          e.d.channel_id === channelId
        )
          void client.invalidateQueries({ queryKey: boardRoot(channelId) });
      }),
    [client, channelId],
  );
  const local = offline && q !== '';
  const asked = local ? '' : q;
  const query = useInfiniteQuery({
    queryKey: boardKey(channelId, asked),
    queryFn: ({ pageParam }) =>
      taskRepository.list(channelId, {
        q: asked || undefined,
        cursor: pageParam,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.next_cursor ?? undefined,
    enabled,
    networkMode: 'offlineFirst',
  });
  const all = tasksOf(query.data);
  const tasks = local ? all.filter((t) => matchesTaskSearch(t.title, q)) : all;
  const first = query.data?.pages[0];
  return {
    tasks: query.data ? tasks : null,
    doneCount: local
      ? tasks.filter((t) => t.status === 'done').length
      : (first?.done_count ?? 0),
    hasMore: !local && query.hasNextPage,
    loadingMore: query.isFetchingNextPage,
    loadMore: () => void query.fetchNextPage(),
    failed: query.isError && !query.data,
  };
}

export const taskKey = (taskId: string) => ['tasks', 'one', taskId];

// C-12: the row changes at once; the answer (or a refusal) puts the server's copy in place.
// S-TASK-02 open on the task follows too.
export function putBoardTask(client: QueryClient, task: Task) {
  client.setQueryData(taskKey(task.id), task);
  client.setQueriesData<Pages>(
    { queryKey: boardRoot(task.channel_id) },
    (data) =>
      data && {
        ...data,
        pages: data.pages.map((p) => ({
          ...p,
          open: p.open.map((t) => (t.id === task.id ? task : t)),
          done: p.done.map((t) => (t.id === task.id ? task : t)),
        })),
      },
  );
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

export const dropBoardTask = (client: QueryClient, task: Task) =>
  client.setQueriesData<Pages>(
    { queryKey: boardRoot(task.channel_id) },
    (data) =>
      data && {
        ...data,
        pages: data.pages.map((p) => ({
          ...p,
          open: p.open.filter((t) => t.id !== task.id),
          done: p.done.filter((t) => t.id !== task.id),
        })),
      },
  );

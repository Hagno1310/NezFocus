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
  return useTaskPages({
    key: (asked) => boardKey(channelId, asked),
    fetch: (asked, cursor) =>
      taskRepository.list(channelId, { q: asked || undefined, cursor }),
    q,
    enabled,
    offline,
  });
}

// One list of tasks: open whole, done 50 at a time. Offline a search runs over what is saved
// for the whole list (spec 02 `offline`, S-TASK-01 `search`).
export function useTaskPages({
  key,
  fetch,
  q,
  enabled,
  offline,
}: {
  key: (asked: string) => unknown[];
  fetch: (asked: string, cursor?: string) => Promise<TaskListResponse>;
  q: string;
  enabled: boolean;
  offline: boolean;
}) {
  const local = offline && q !== '';
  const asked = local ? '' : q;
  const query = useInfiniteQuery({
    queryKey: key(asked),
    queryFn: ({ pageParam }) => fetch(asked, pageParam),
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
    refresh: () => query.refetch({ throwOnError: true }),
    loadedAt: query.dataUpdatedAt,
    failed: query.isError && !query.data,
  };
}

export const taskKey = (taskId: string) => ['tasks', 'one', taskId];

// S-TASK-01 Việc cần làm (P4-A1.6 #167): every query of the tab (server chip, search).
export const mineRoot = ['tasks', 'mine'];

// C-12: the row changes at once; the answer (or a refusal) puts the server's copy in place —
// on the Task Board, in Việc cần làm and on S-TASK-02 open on it.
export function putTask(client: QueryClient, task: Task) {
  client.setQueryData(taskKey(task.id), task);
  for (const queryKey of [boardRoot(task.channel_id), mineRoot])
    client.setQueriesData<Pages>(
      { queryKey },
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

export function dropTask(client: QueryClient, task: Task) {
  client.removeQueries({ queryKey: taskKey(task.id) });
  for (const queryKey of [boardRoot(task.channel_id), mineRoot])
    client.setQueriesData<Pages>(
      { queryKey },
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
}

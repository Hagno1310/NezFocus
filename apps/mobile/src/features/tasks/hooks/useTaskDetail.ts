import type { Task, TaskHistoryEntry } from '@nezfocus/shared';
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { UserMinus } from 'lucide-react-native';
import { useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from 'zustand';
import { taskRepository } from '../../../data/tasks';
import { onGatewayEvent } from '../../../domain/gateway/gatewayStore';
import { homeStore } from '../../../domain/servers/homeStore';
import { sessionStore } from '../../../domain/session/sessionStore';
import { taskFailure } from '../../../domain/tasks/taskFailure';
import { removedBy } from '../../../domain/tasks/taskHistory';
import { showToast } from '../../../shared/ui/Toast';
import { putTask, taskKey } from './useBoardTasks';

const HISTORY_PAGE = 50;
const historyKey = (taskId: string) => ['tasks', 'history', taskId];

export const refreshHistory = (client: QueryClient, taskId: string) =>
  client.invalidateQueries({ queryKey: historyKey(taskId) });

// A task I may not see (gone, board off, channel lost) answers 40401: no point asking again.
const retry = (count: number, err: unknown) =>
  count < 2 && !['gone', 'forbidden'].includes(taskFailure(err));

// S-TASK-02 Lịch sử (newest first) and the `history` screen, which asks for older pages.
export function useTaskHistory(taskId: string) {
  const query = useInfiniteQuery({
    queryKey: historyKey(taskId),
    queryFn: ({ pageParam }) =>
      taskRepository.history(taskId, {
        before: pageParam,
        limit: HISTORY_PAGE,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) =>
      last.length === HISTORY_PAGE ? last.at(-1)?.id : undefined,
    networkMode: 'offlineFirst',
    retry,
  });
  return {
    entries: query.data?.pages.flat() ?? null,
    hasMore: query.hasNextPage,
    loadMore: () => void query.fetchNextPage(),
  };
}

export type DetailState =
  | { kind: 'loading' }
  | { kind: 'lost' } // `lost-access`
  | { kind: 'deleted' } // 05 › Chỉ ghi luật: deleted while viewing
  | { kind: 'ready'; task: Task };

// S-TASK-02 with the current data (CR-21): TASK_UPDATE redraws it, TASK_DELETE turns it into
// S-TASK-03 edit: the task as last loaded, asked again when the screen opens.
export const useTaskToEdit = (taskId: string | undefined) =>
  useQuery({
    queryKey: taskKey(taskId ?? ''),
    queryFn: () => taskRepository.get(taskId!),
    enabled: !!taskId,
  });

// "Việc này đã bị xóa"; losing the channel or its Task Board turns it into `lost-access`.
export function useTaskDetail(taskId: string): DetailState {
  const { t } = useTranslation();
  const client = useQueryClient();
  const meId = useStore(sessionStore, (s) => s.user?.id ?? null);
  const [deleted, setDeleted] = useState(false);
  const query = useQuery({
    queryKey: taskKey(taskId),
    queryFn: () => taskRepository.get(taskId),
    networkMode: 'offlineFirst',
    retry,
  });
  const task = query.data;

  // Edge `removed-while-viewing`: "Bình đã gỡ bạn khỏi việc này"; the remover's name comes with
  // the history line the change wrote.
  const onUpdate = useEffectEvent((next: Task, updatedBy: string) => {
    const before = client.getQueryData<Task>(taskKey(taskId));
    putTask(client, next);
    void refreshHistory(client, taskId);
    if (!before || !removedBy(before, next, meId, updatedBy)) return;
    void taskRepository
      .history(taskId, { limit: 5 })
      .catch((): TaskHistoryEntry[] => [])
      .then((entries) => {
        const by = entries.find((e) => e.actor?.id === updatedBy)?.actor;
        showToast({
          icon: UserMinus,
          message: t('tasks.removedYou', {
            name: by?.display_name ?? by?.username ?? t('ui.deletedUser'),
          }),
        });
      });
  });
  useEffect(
    () =>
      onGatewayEvent((e) => {
        if (e.t === 'TASK_UPDATE' && e.d.id === taskId) {
          const { updated_by, ...next } = e.d;
          onUpdate(next, updated_by);
        } else if (e.t === 'TASK_DELETE' && e.d.id === taskId) {
          if (e.d.deleted_by !== meId) setDeleted(true);
        }
      }),
    [taskId, meId],
  );

  // homeStore lists the channels I may view; known but missing or switched off = lost access.
  const serverId = task?.server_id;
  const lost = useStore(homeStore, (s) => {
    if (!serverId || !s.servers) return false;
    if (!s.servers.some((x) => x.id === serverId)) return true;
    const channels = s.channels[serverId];
    if (!channels) return false;
    const channel = channels.find((c) => c.id === task.channel_id);
    return !channel?.task_board_enabled;
  });

  if (deleted) return { kind: 'deleted' };
  if (lost) return { kind: 'lost' };
  if (task) return { kind: 'ready', task };
  if (query.isError && ['gone', 'forbidden'].includes(taskFailure(query.error)))
    return { kind: 'lost' };
  return { kind: 'loading' };
}

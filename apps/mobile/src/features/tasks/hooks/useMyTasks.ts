import { TaskListResponse, groupMyTasks, myTasksBadge } from '@nezfocus/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { localKv } from '../../../data/db/kv';
import { taskRepository } from '../../../data/tasks';
import { taskFailure } from '../../../domain/tasks/taskFailure';
import { onGatewayEvent } from '../../../domain/gateway/gatewayStore';
import { useChatClock } from '../../chat/hooks/useChatClock';
import { mineRoot, useTaskPages } from './useBoardTasks';

const mineKey = (serverId: string | null, q: string) => [
  ...mineRoot,
  serverId ?? '',
  q,
];

// A task given to me or changed; losing a channel shows at the next refresh (STUDY-08 AC2).
const ASK_AGAIN = new Set(['TASK_CREATE', 'TASK_UPDATE', 'TASK_DELETE']);

const SAVED_KEY = 'tasks.mine';

// STUDY-08 AC3 / SRS 7.3.2: the first page of the whole list stays on the device (Đã xong only
// its first 50), for opening the tab offline.
async function mineFirstPage(q: string, serverId: string | null) {
  const whole = !q && !serverId;
  try {
    const page = await taskRepository.mine({
      q: q || undefined,
      server_id: serverId ?? undefined,
    });
    if (whole) void localKv.set(SAVED_KEY, page).catch(() => {});
    return page;
  } catch (err) {
    if (!whole || taskFailure(err) !== 'offline') throw err;
    const saved = TaskListResponse.safeParse(
      await localKv.get(SAVED_KEY).catch(() => null),
    );
    if (!saved.success) throw err;
    return saved.data;
  }
}

// REQ-STUDY-08 Việc cần làm: mine from every server, or one (chip lọc), searched by title.
export function useMyTasks(
  serverId: string | null,
  q: string,
  offline: boolean,
) {
  const client = useQueryClient();
  useEffect(
    () =>
      onGatewayEvent((e) => {
        if (ASK_AGAIN.has(e.t))
          void client.invalidateQueries({ queryKey: mineRoot });
      }),
    [client],
  );
  return useTaskPages({
    key: (asked) => mineKey(serverId, asked),
    fetch: (asked, cursor) =>
      cursor
        ? taskRepository.mine({
            q: asked || undefined,
            cursor,
            server_id: serverId ?? undefined,
          })
        : mineFirstPage(asked, serverId),
    q,
    enabled: true,
    offline,
  });
}

// SRS 3.1: the Việc tab badge — overdue and due today, not done.
export function useMyTasksBadge() {
  const { now, timeZone } = useChatClock();
  const { tasks } = useMyTasks(null, '', false);
  if (!tasks) return undefined;
  return myTasksBadge(groupMyTasks(tasks, now, timeZone)) || undefined;
}

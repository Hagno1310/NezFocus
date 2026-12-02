import { groupMyTasks, myTasksBadge } from '@nezfocus/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { taskRepository } from '../../../data/tasks';
import { onGatewayEvent } from '../../../domain/gateway/gatewayStore';
import { useChatClock } from '../../chat/hooks/useChatClock';
import { mineRoot, useTaskPages } from './useBoardTasks';

const mineKey = (serverId: string | null, q: string) => [
  ...mineRoot,
  serverId ?? '',
  q,
];

// What may add a task to my list or take one away: a task changing, a Task Board or a channel's
// overwrites changing (AC2), a server or my place in it going.
const ASK_AGAIN = new Set([
  'TASK_CREATE',
  'TASK_UPDATE',
  'TASK_DELETE',
  'CHANNEL_UPDATE',
  'CHANNEL_DELETE',
  'SERVER_DELETE',
  'SERVER_MEMBER_UPDATE',
  'SERVER_MEMBER_REMOVE',
  'SERVER_ROLE_UPDATE',
]);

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
      taskRepository.mine({
        q: asked || undefined,
        cursor,
        server_id: serverId ?? undefined,
      }),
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

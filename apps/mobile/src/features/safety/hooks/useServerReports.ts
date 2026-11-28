import type { ReportActionRequest } from '@nezfocus/shared';
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useRef } from 'react';
import { useStore } from 'zustand';
import { serverReportsRepository } from '../../../data/safety/serverReports';
import { onGatewayEvent } from '../../../domain/gateway/gatewayStore';
import { homeStore } from '../../../domain/servers/homeStore';
import {
  orderTargets,
  type ReportStatus,
} from '../../../domain/safety/serverReports';
import { useServerAccess } from '../../servers/hooks/useServerAccess';

export const serverReportsRoot = (serverId: string) => [
  'serverReports',
  serverId,
];

// The queue is only for MANAGE_MESSAGES (S-SET-01 row "Báo cáo"); others never ask.
export function useSeesReports(serverId: string | null) {
  return !!useServerAccess(serverId)?.settingsRows.includes('reports');
}

// CR-28 #43a: no Gateway event of its own; a `reports_pending` inbox item reads it again, and
// so does a deleted message (CR-18 #6: deleting a reported message closes its reports).
function useReportsPendingEvent(serverId: string | null) {
  const qc = useQueryClient();
  useEffect(
    () =>
      onGatewayEvent((e) => {
        const server =
          e.t === 'NOTIFICATION_CREATE' && e.d.type === 'reports_pending'
            ? e.d.data.server_id
            : e.t === 'MESSAGE_DELETE' || e.t === 'MESSAGE_DELETE_BULK'
              ? e.d.server_id
              : null;
        if (server && (!serverId || server === serverId))
          void qc.invalidateQueries({ queryKey: serverReportsRoot(server) });
      }),
    [qc, serverId],
  );
}

// The queue changes with no event (CR-28 #43a): read again each time the screen comes back;
// the first focus is the query's own first fetch.
// Invalidating (not refetch()) keeps a disabled query (no MANAGE_MESSAGES) silent.
export function useRefetchOnFocus(queryKey: readonly unknown[]) {
  const qc = useQueryClient();
  const first = useRef(true);
  const key = JSON.stringify(queryKey);
  useFocusEffect(
    useCallback(() => {
      if (first.current) first.current = false;
      else
        void qc.invalidateQueries({ queryKey: JSON.parse(key) as unknown[] });
    }, [qc, key]),
  );
}

// One number on S-SET-01, the drawer header and S-HOME-09 (C-13 `count · neutral`): the
// targets this viewer sees (AC4, AC6: two moderators may see different numbers).
export function usePendingReportCount(serverId: string | null) {
  const sees = useSeesReports(serverId);
  useReportsPendingEvent(serverId);
  const queryKey = [...serverReportsRoot(serverId ?? ''), 'count'];
  const query = useQuery({
    queryKey,
    queryFn: async () =>
      (await serverReportsRepository.list(serverId!, { status: 'open' }))
        .open_count,
    enabled: sees && !!serverId,
    staleTime: 0,
  });
  useRefetchOnFocus(queryKey);
  return sees ? (query.data ?? 0) : 0;
}

// S-SET-05 lists, page by page (08 › Edge case "Rất nhiều … báo cáo").
export function useServerReportList(serverId: string, status: ReportStatus) {
  useReportsPendingEvent(serverId);
  const query = useInfiniteQuery({
    queryKey: [...serverReportsRoot(serverId), 'list', status],
    queryFn: ({ pageParam }) =>
      serverReportsRepository.list(serverId, { status, after: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.next_cursor,
    staleTime: 0,
  });
  const pages = query.data?.pages ?? [];
  return {
    query,
    targets: orderTargets(
      status,
      pages.flatMap((p) => p.targets),
    ),
    openCount: pages[0]?.open_count ?? null,
  };
}

export function useServerReport(serverId: string, targetId: string) {
  return useQuery({
    queryKey: [...serverReportsRoot(serverId), 'one', targetId],
    queryFn: () => serverReportsRepository.get(serverId, targetId),
    staleTime: 0,
  });
}

export function useReportAction(serverId: string, targetId: string) {
  const qc = useQueryClient();
  return async (body: ReportActionRequest) => {
    try {
      const done = await serverReportsRepository.act(serverId, targetId, body);
      qc.setQueryData([...serverReportsRoot(serverId), 'one', targetId], done);
      return done;
    } finally {
      void qc.invalidateQueries({ queryKey: serverReportsRoot(serverId) });
    }
  };
}

// 02 S-HOME-04 `delete-confirm`: "2 báo cáo về tin này sẽ chuyển sang Đã xử lý." only for a
// viewer who sees those reports (CR-18 #3, CR-28 #43b).
export function useMessageReportCount(
  message: { id: string; channel_id: string } | null | undefined,
) {
  const messageId = message?.id ?? null;
  // The server of a channel the drawer knows; a DM has none (no server queue).
  const serverId = useStore(homeStore, (s) => {
    const channelId = message?.channel_id;
    if (!channelId) return null;
    for (const [id, list] of Object.entries(s.channels))
      if (list?.some((c) => c.id === channelId)) return id;
    return null;
  });
  const sees = useSeesReports(serverId);
  const query = useQuery({
    queryKey: [...serverReportsRoot(serverId ?? ''), 'message', messageId],
    queryFn: async () =>
      (
        await serverReportsRepository.list(serverId!, {
          status: 'open',
          messageId: messageId!,
        })
      ).targets.reduce((n, x) => n + x.report_count, 0),
    enabled: sees && !!serverId && !!messageId,
    staleTime: 0,
  });
  return sees && messageId ? (query.data ?? 0) : 0;
}

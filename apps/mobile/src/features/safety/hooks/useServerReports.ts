import type { ReportActionRequest } from '@nezfocus/shared';
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { reportRepository } from '../../../data/safety';
import { onGatewayEvent } from '../../../domain/gateway/gatewayStore';
import {
  isAlreadyHandled,
  type ReportStatus,
} from '../../../domain/safety/serverReports';
import { useServerAccess } from '../../servers/hooks/useServerAccess';
import { pendingLabel } from '../reportText';

export const serverReportsRoot = (serverId: string) => [
  'serverReports',
  serverId,
];

const detailKey = (serverId: string, targetId: string) => [
  ...serverReportsRoot(serverId),
  'one',
  targetId,
];

// The queue is only for MANAGE_MESSAGES (S-SET-01 row "Báo cáo"); others never ask.
export function useSeesReports(serverId: string | null) {
  return !!useServerAccess(serverId)?.settingsRows.includes('reports');
}

// CR-28 #43a: no event of its own; `reports_pending` and a deleted message (CR-18 #6) reread it.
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

// CR-28 #43a: no event, so reread on focus; invalidating keeps a disabled query silent.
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

// AC4, AC6: the targets this viewer sees; two moderators may see different numbers.
function usePendingReportCount(serverId: string | null) {
  const sees = useSeesReports(serverId);
  useReportsPendingEvent(serverId);
  const queryKey = [...serverReportsRoot(serverId ?? ''), 'count'];
  const query = useQuery({
    queryKey,
    queryFn: async () =>
      (await reportRepository.list(serverId!, { status: 'open' })).open_count,
    enabled: sees && !!serverId,
    staleTime: 0,
  });
  useRefetchOnFocus(queryKey);
  return sees ? (query.data ?? 0) : 0;
}

// CR-18 #10: one number for S-SET-01, the drawer and S-HOME-09, with its screen-reader name.
export function usePendingReportsBadge(serverId: string | null) {
  const { t } = useTranslation();
  const count = usePendingReportCount(serverId);
  return (label: string) => ({ count, label: pendingLabel(t, label, count) });
}

// 08 › Edge case "Rất nhiều … báo cáo": page by page, in the server's order.
export function useServerReportList(serverId: string, status: ReportStatus) {
  useReportsPendingEvent(serverId);
  const query = useInfiniteQuery({
    queryKey: [...serverReportsRoot(serverId), 'list', status],
    queryFn: ({ pageParam }) =>
      reportRepository.list(serverId, { status, after: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.next_cursor,
    staleTime: 0,
  });
  const pages = query.data?.pages ?? [];
  return {
    query,
    targets: pages.flatMap((p) => p.targets),
    openCount: pages[0]?.open_count ?? null,
  };
}

export function useServerReport(serverId: string, targetId: string) {
  return useQuery({
    queryKey: detailKey(serverId, targetId),
    queryFn: () => reportRepository.get(serverId, targetId),
    staleTime: 0,
  });
}

// The answer is the handled detail, so only lists / counts are reread; 40901 rereads it once.
export function useReportAction(serverId: string, targetId: string) {
  const qc = useQueryClient();
  const key = detailKey(serverId, targetId);
  return useMutation({
    mutationFn: (body: ReportActionRequest) =>
      reportRepository.act(serverId, targetId, body),
    onSuccess: (done) => qc.setQueryData(key, done),
    onError: (err) =>
      isAlreadyHandled(err)
        ? qc.refetchQueries({ queryKey: key, exact: true })
        : undefined,
    onSettled: () =>
      void qc.invalidateQueries({
        queryKey: serverReportsRoot(serverId),
        predicate: (q) => q.queryKey[2] !== 'one',
      }),
  });
}

// CR-18 #3, CR-28 #43b: the S-HOME-04 count only for a viewer who sees those reports.
export function useMessageReportCount(
  serverId: string | null,
  messageId: string | null,
) {
  const sees = useSeesReports(serverId);
  const query = useQuery({
    queryKey: [...serverReportsRoot(serverId ?? ''), 'message', messageId],
    queryFn: async () =>
      (
        await reportRepository.list(serverId!, {
          status: 'open',
          messageId: messageId!,
        })
      ).targets.reduce((n, x) => n + x.report_count, 0),
    enabled: sees && !!serverId && !!messageId,
    staleTime: 0,
  });
  return sees && messageId ? (query.data ?? 0) : 0;
}

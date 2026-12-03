import {
  caseNoOf,
  ErrorCode,
  type AdminReportRow,
  type ReportReason,
} from '@nezfocus/shared';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Inbox, Info, RefreshCw, SearchX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { ApiError } from '../../data/api/client';
import { adminReports } from '../../data/repositories';
import {
  DEFAULT_SCOPE,
  emptyKind,
  filterOf,
  QUEUE_DEFAULTS,
  tabOf,
  type QueueTab,
} from '../../domain/reports/queue';
import {
  notDueText,
  REASON_LABEL,
  TYPE_LABEL,
} from '../../domain/reports/reportText';
import { useListQuery } from '../../shared/list/listQuery';
import { Button } from '../../shared/ui/Button';
import { EmptyState } from '../../shared/ui/EmptyState';
import { FilterBar } from '../../shared/ui/inputs/FilterBar';
import {
  FilterSelect,
  type FilterOption,
} from '../../shared/ui/inputs/FilterSelect';
import { SearchInput } from '../../shared/ui/inputs/SearchInput';
import { typingIn } from '../../shared/ui/keys';
import { ListHeader, PageTabs } from '../../shared/ui/page/PageHeader';
import { DataTable } from '../../shared/ui/table/DataTable';
import { Pagination } from '../../shared/ui/table/Pagination';
import { usePageTitle } from '../shell/usePageTitle';
import { HANDLED_COLUMNS, QUEUE_COLUMNS } from './reportColumns';
import { adminAccountsKey, reportKeys } from './reportQueries';
import styles from './ReportsQueuePage.module.css';

// What a row hands the case page (S-ADM-RPT-02): the URL to go back to and, from Đang chờ, the
// filtered queue frozen at that moment for "Việc 3 / 12" (C-46).
export type CaseLinkState = { from: string; queue?: number[] };

const TYPE_OPTIONS: FilterOption[] = Object.entries(TYPE_LABEL).map(
  ([value, label]) => ({ value, label }),
);
const REASON_OPTIONS: FilterOption[] = (
  Object.keys(REASON_LABEL) as ReportReason[]
).map((value) => ({ value, label: REASON_LABEL[value] }));
const SCOPE_OPTIONS: Record<QueueTab, FilterOption[]> = {
  open: [
    { value: 'needs_admin', label: 'Cần admin' },
    { value: 'admin_only', label: 'Chỉ admin' },
    { value: 'moderated', label: 'Có người quản lý server' },
    { value: 'all', label: 'Tất cả' },
  ],
  handled: [
    { value: 'all', label: 'Tất cả' },
    { value: 'admin_only', label: 'Chỉ admin' },
    { value: 'moderated', label: 'Có người quản lý server' },
  ],
};

const withoutPage = (params: URLSearchParams) => {
  const next = new URLSearchParams(params);
  next.delete('page');
  return next.toString();
};

// S-ADM-RPT-01 · Hàng đợi báo cáo (REQ-ADMIN-03).
export function ReportsQueuePage() {
  usePageTitle('Báo cáo');
  const queryClient = useQueryClient();
  const [params] = useSearchParams();
  const tab = tabOf(params.get('tab'));

  // Each tab keeps its own filters: a tab link goes back to where that tab was, on page 1.
  const [remembered, setRemembered] = useState<Record<QueueTab, string>>({
    open: '',
    handled: 'tab=handled',
  });
  const here = withoutPage(params);
  if (remembered[tab] !== here) setRemembered({ ...remembered, [tab]: here });
  const tabUrl = (t: QueueTab) =>
    remembered[t] ? `/reports?${remembered[t]}` : '/reports';

  return (
    <div className={styles.page}>
      <ListHeader
        title="Báo cáo"
        actions={
          <Button
            variant="secondary"
            size="S"
            onClick={() =>
              void queryClient.invalidateQueries({ queryKey: reportKeys.all })
            }
          >
            <RefreshCw size={18} aria-hidden />
            Làm mới
          </Button>
        }
      />
      <PageTabs
        label="Báo cáo"
        tabs={[
          { to: tabUrl('open'), label: 'Đang chờ', active: tab === 'open' },
          {
            to: tabUrl('handled'),
            label: 'Đã xử lý',
            active: tab === 'handled',
          },
        ]}
      />
      <Queue key={tab} tab={tab} />
    </div>
  );
}

function Queue({ tab }: { tab: QueueTab }) {
  const list = useListQuery('reports', QUEUE_DEFAULTS[tab], { keep: ['tab'] });
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const search = useRef<HTMLInputElement>(null);
  const [missingCase, setMissingCase] = useState<number | null>(null);

  const filter = filterOf(tab, list.filters, list.q);
  const page = useQuery({
    queryKey: reportKeys.list({
      ...filter,
      page: list.page,
      page_size: list.pageSize,
    }),
    queryFn: ({ queryKey }) => adminReports.list(queryKey[3]),
  });
  const queue = useQuery({
    queryKey: reportKeys.caseNos(filter),
    queryFn: ({ queryKey }) => adminReports.caseNos(queryKey[3]),
    enabled: tab === 'open',
  });
  const admins = useQuery({
    queryKey: adminAccountsKey,
    queryFn: () => adminReports.admins(),
    enabled: tab === 'handled',
    staleTime: 5 * 60_000,
  });

  // "/" puts the cursor in the search box, unless typing somewhere else.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (typingIn(e.target)) return;
      e.preventDefault();
      search.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const from = location.pathname + location.search;

  // "57" / "#57" + Enter opens the case from any tab; one that does not exist stays here.
  const openCase = async (caseNo: number) => {
    try {
      await queryClient.fetchQuery({
        queryKey: reportKeys.detail(caseNo),
        queryFn: () => adminReports.detail(caseNo),
      });
    } catch (e) {
      if (e instanceof ApiError && e.code === ErrorCode.NotFound) {
        setMissingCase(caseNo);
        return;
      }
      // Any other failure: the case page shows its own error.
    }
    void navigate(`/reports/${caseNo}`, {
      state: { from } satisfies CaseLinkState,
    });
  };

  const data = page.data;
  const shownMissing =
    missingCase !== null && caseNoOf(list.search) === missingCase;
  const empty = emptyKind(
    tab,
    list.q,
    list.filtered,
    data?.not_due_count ?? null,
    shownMissing ? missingCase : null,
  );
  const clearSearch = {
    label: 'Xóa tìm kiếm',
    onClick: () => list.setSearch(''),
  };
  const seeAll = () => list.setFilter('scope', 'all');

  const handlerOptions: FilterOption[] = [
    { value: 'all', label: 'Tất cả' },
    ...(admins.data?.admins ?? []).map((a) => ({
      value: `admin:${a.id}`,
      label: a.name,
    })),
    { value: 'moderator', label: 'Người quản lý server' },
  ];

  const filters = (
    <FilterBar
      filtered={list.filtered}
      onClearFilters={list.clearFilters}
      found={
        data && (list.q || list.filtered)
          ? { count: data.total, noun: 'việc' }
          : null
      }
    >
      <SearchInput
        label="Tìm báo cáo"
        placeholder="Tìm mã việc hoặc tên người"
        value={list.search}
        onChange={list.setSearch}
        inputRef={search}
        className={styles.search}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return;
          const caseNo = caseNoOf(list.search);
          if (caseNo === null) return;
          e.preventDefault();
          void openCase(caseNo);
        }}
      />
      {tab === 'handled' && (
        <FilterSelect
          label="Người xử lý"
          options={handlerOptions}
          value={list.filters.handled_by as string}
          defaultValue="all"
          onChange={(v) => list.setFilter('handled_by', v)}
        />
      )}
      <FilterSelect
        label="Phạm vi"
        options={SCOPE_OPTIONS[tab]}
        value={filter.scope}
        defaultValue={DEFAULT_SCOPE[tab]}
        onChange={(v) => list.setFilter('scope', v)}
      />
      <FilterSelect
        multiple
        label="Loại"
        options={TYPE_OPTIONS}
        value={filter.type}
        onChange={(v) => list.setFilter('type', v)}
      />
      <FilterSelect
        multiple
        label="Lý do"
        options={REASON_OPTIONS}
        value={filter.reason}
        onChange={(v) => list.setFilter('reason', v)}
      />
    </FilterBar>
  );

  // `empty`: Cần admin is clear, so the mascot takes the table's place (no head, no pages).
  if (data && data.total === 0 && empty.kind === 'queue-clear' && !shownMissing)
    return (
      <>
        {filters}
        <EmptyState
          title="Không còn việc nào cần admin"
          text={
            empty.notDue > 0
              ? notDueText(empty.notDue)
              : 'Báo cáo mới sẽ hiện ở đây.'
          }
          action={
            empty.notDue > 0
              ? { label: 'Xem tất cả', onClick: seeAll }
              : undefined
          }
        />
      </>
    );

  const tableEmpty =
    empty.kind === 'case-not-found'
      ? {
          icon: SearchX,
          text: `Không có việc #${empty.caseNo}`,
          action: clearSearch,
        }
      : empty.kind === 'search'
        ? {
            icon: SearchX,
            text: `Không có việc nào khớp “${empty.q}”`,
            action: clearSearch,
          }
        : empty.kind === 'filtered'
          ? {
              icon: SearchX,
              text: 'Không có việc nào khớp bộ lọc',
              action: { label: 'Xóa bộ lọc', onClick: list.clearFilters },
            }
          : { icon: Inbox, text: 'Chưa có việc nào được xử lý' };

  const state = shownMissing
    ? 'empty'
    : page.isPending
      ? 'loading'
      : page.isError
        ? 'error'
        : data!.total === 0
          ? 'empty'
          : 'ready';
  const notDue = data?.not_due_count ?? 0;

  return (
    <>
      {filters}
      <DataTable<AdminReportRow>
        caption={tab === 'open' ? 'Việc đang chờ' : 'Việc đã xử lý'}
        columns={tab === 'open' ? QUEUE_COLUMNS : HANDLED_COLUMNS}
        rows={data?.items ?? []}
        rowKey={(r) => String(r.case_no)}
        state={state}
        rowHref={(r) => `/reports/${r.case_no}`}
        rowState={(): CaseLinkState =>
          tab === 'open' ? { from, queue: queue.data?.case_nos } : { from }
        }
        empty={tableEmpty}
        onRetry={() => void page.refetch()}
      />
      {state === 'ready' && (
        <>
          {tab === 'open' && filter.scope === 'needs_admin' && notDue > 0 && (
            <p className={styles.hint}>
              <Info size={16} aria-hidden className={styles.hintIcon} />
              {notDueText(notDue)}
              <button
                type="button"
                className={styles.hintLink}
                onClick={seeAll}
              >
                Xem tất cả
              </button>
            </p>
          )}
          <Pagination
            page={list.page}
            pageSize={list.pageSize}
            total={data!.total}
            noun="việc"
            onPage={list.setPage}
            onPageSize={list.setPageSize}
          />
        </>
      )}
    </>
  );
}

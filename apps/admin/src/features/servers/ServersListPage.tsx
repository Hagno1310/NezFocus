import { ErrorCode, type AdminServerRow, type SortDir } from '@nezfocus/shared';
import { useQuery } from '@tanstack/react-query';
import { SearchX } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { ApiError } from '../../data/api/client';
import { adminServers } from '../../data/repositories';
import { useListQuery } from '../../shared/list/listQuery';
import { FilterBar } from '../../shared/ui/inputs/FilterBar';
import { SearchInput } from '../../shared/ui/inputs/SearchInput';
import { typingIn } from '../../shared/ui/keys';
import { ListHeader } from '../../shared/ui/page/PageHeader';
import { DataTable } from '../../shared/ui/table/DataTable';
import { Pagination } from '../../shared/ui/table/Pagination';
import { usePageTitle } from '../shell/usePageTitle';
import type { UserLinkState } from '../users/userQueries';
import { SERVER_COLUMNS } from './serverColumns';
import { serverKeys } from './serverQueries';
import styles from './ServersPage.module.css';

const DEFAULTS = {
  sort: 'created_at',
  dir: 'desc' as SortDir,
  filters: {},
};

const badQuery = (e: unknown) =>
  e instanceof ApiError && e.code === ErrorCode.ValidationError;

// S-ADM-SRV-01 · Danh sách server (REQ-ADMIN-05). No filters: the SRS has none.
export function ServersListPage() {
  usePageTitle('Server');
  const list = useListQuery('servers', DEFAULTS);
  const location = useLocation();
  const [, setParams] = useSearchParams();
  const search = useRef<HTMLInputElement>(null);

  const page = useQuery({
    queryKey: serverKeys.list({
      q: list.q || undefined,
      sort: list.sort ?? DEFAULTS.sort,
      dir: list.dir ?? DEFAULTS.dir,
      page: list.page,
      page_size: list.pageSize,
    }),
    queryFn: ({ queryKey }) => adminServers.list(queryKey[3]),
    retry: (count, e) => !badQuery(e) && count < 2,
  });

  // A link the API refuses (unknown sort, a search over 100) goes back to the default list,
  // quietly (as the user list).
  const bad = badQuery(page.error);
  useEffect(() => {
    if (!bad) return;
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete('sort');
        next.delete('dir');
        next.delete('q'); // longer than the API takes (100)
        return next;
      },
      { replace: true },
    );
  }, [bad, setParams]);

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

  const data = page.data;
  const state =
    page.isPending || bad
      ? 'loading'
      : page.isError
        ? 'error'
        : data!.total === 0
          ? 'empty'
          : 'ready';
  const from = location.pathname + location.search;

  return (
    <div className={styles.page}>
      <ListHeader title="Server" />
      <FilterBar
        found={data && list.q ? { count: data.total, noun: 'server' } : null}
      >
        <SearchInput
          label="Tìm server"
          placeholder="Tìm tên server"
          value={list.search}
          onChange={list.setSearch}
          inputRef={search}
          className={styles.search}
        />
      </FilterBar>
      <DataTable<AdminServerRow>
        caption="Danh sách server"
        columns={SERVER_COLUMNS}
        rows={data?.items ?? []}
        rowKey={(s) => s.id}
        state={state}
        rowHref={(s) => `/servers/${s.id}`}
        rowState={(): UserLinkState => ({ from })}
        sort={list.sort}
        dir={list.dir}
        onSort={list.setSort}
        empty={{
          icon: SearchX,
          text: `Không có server nào khớp “${list.q}”`,
          action: { label: 'Xóa tìm kiếm', onClick: () => list.setSearch('') },
        }}
        onRetry={() => void page.refetch()}
      />
      {state === 'ready' && (
        <Pagination
          page={list.page}
          pageSize={list.pageSize}
          total={data!.total}
          noun="server"
          onPage={list.setPage}
          onPageSize={list.setPageSize}
        />
      )}
    </div>
  );
}

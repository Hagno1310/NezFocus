import {
  ErrorCode,
  type AdminUserRow,
  type AdminUserStatusFilter,
  type SortDir,
} from '@nezfocus/shared';
import { useQuery } from '@tanstack/react-query';
import { SearchX } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { ApiError } from '../../data/api/client';
import { adminUsers } from '../../data/repositories';
import { useListQuery } from '../../shared/list/listQuery';
import { FilterBar } from '../../shared/ui/inputs/FilterBar';
import { SearchInput } from '../../shared/ui/inputs/SearchInput';
import { SegmentFilter } from '../../shared/ui/inputs/SegmentFilter';
import { typingIn } from '../../shared/ui/keys';
import { ListHeader } from '../../shared/ui/page/PageHeader';
import { DataTable } from '../../shared/ui/table/DataTable';
import { Pagination } from '../../shared/ui/table/Pagination';
import { usePageTitle } from '../shell/usePageTitle';
import { USER_COLUMNS } from './userColumns';
import { userKeys, type UserLinkState } from './userQueries';
import styles from './UsersPage.module.css';

const STATUS_OPTIONS: { value: AdminUserStatusFilter; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'active', label: 'Hoạt động' },
  { value: 'suspended', label: 'Bị khóa' },
  { value: 'pending_deletion', label: 'Chờ xóa' },
];
const DEFAULTS = {
  sort: 'created_at',
  dir: 'desc' as SortDir,
  filters: { status: 'all' },
};

// S-ADM-USR-01 · Danh sách người dùng (REQ-ADMIN-04).
export function UsersListPage() {
  usePageTitle('Người dùng');
  const list = useListQuery('users', DEFAULTS);
  const location = useLocation();
  const [, setParams] = useSearchParams();
  const search = useRef<HTMLInputElement>(null);
  const status = list.filters.status as AdminUserStatusFilter;

  const page = useQuery({
    queryKey: userKeys.list({
      q: list.q || undefined,
      status,
      sort: list.sort ?? DEFAULTS.sort,
      dir: list.dir ?? DEFAULTS.dir,
      page: list.page,
      page_size: list.pageSize,
    }),
    queryFn: ({ queryKey }) => adminUsers.list(queryKey[3]),
    retry: (count, e) => !badQuery(e) && count < 2,
  });

  // B3: a link the API refuses (unknown sort / status, a search over 100) goes back to the
  // default list, quietly.
  const bad = badQuery(page.error);
  useEffect(() => {
    if (!bad) return;
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete('sort');
        next.delete('dir');
        next.delete('status');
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
  const statusLabel = STATUS_OPTIONS.find((o) => o.value === status)?.label;
  const empty = list.filtered
    ? {
        icon: SearchX,
        text: list.q
          ? `Không có người dùng nào khớp “${list.q}” trong ${statusLabel}`
          : `Không có người dùng nào trong ${statusLabel}`,
        action: { label: 'Xóa bộ lọc', onClick: list.clearFilters },
      }
    : {
        icon: SearchX,
        text: `Không có người dùng nào khớp “${list.q}”`,
        action: { label: 'Xóa tìm kiếm', onClick: () => list.setSearch('') },
      };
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
      <ListHeader title="Người dùng" />
      <FilterBar
        found={
          data && (list.q || list.filtered)
            ? { count: data.total, noun: 'người dùng' }
            : null
        }
      >
        <SearchInput
          label="Tìm người dùng"
          placeholder="Tìm username hoặc email"
          value={list.search}
          onChange={list.setSearch}
          inputRef={search}
          className={styles.search}
        />
        <SegmentFilter
          label="Trạng thái"
          options={STATUS_OPTIONS}
          value={status}
          onChange={(v) => list.setFilter('status', v)}
        />
      </FilterBar>
      <DataTable<AdminUserRow>
        caption="Danh sách người dùng"
        columns={USER_COLUMNS}
        rows={data?.items ?? []}
        rowKey={(u) => u.id}
        state={state}
        rowHref={(u) => `/users/${u.id}`}
        rowState={(): UserLinkState => ({ from })}
        sort={list.sort}
        dir={list.dir}
        onSort={list.setSort}
        empty={empty}
        onRetry={() => void page.refetch()}
      />
      {state === 'ready' && (
        <Pagination
          page={list.page}
          pageSize={list.pageSize}
          total={data!.total}
          noun="người dùng"
          onPage={list.setPage}
          onPageSize={list.setPageSize}
        />
      )}
    </div>
  );
}

const badQuery = (e: unknown) =>
  e instanceof ApiError && e.code === ErrorCode.ValidationError;

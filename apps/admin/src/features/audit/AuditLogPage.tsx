import type { AdminAuditItem } from '@nezfocus/shared';
import { useQuery } from '@tanstack/react-query';
import { ScrollText, SearchX } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { adminAudit } from '../../data/repositories';
import {
  actionOptions,
  actorOptions,
  AUDIT_DEFAULTS,
  auditParams,
  auditViewOf,
  entryOf,
  RANGE_LABEL,
  rangeText,
} from '../../domain/audit/auditText';
import { useListQuery } from '../../shared/list/listQuery';
import {
  DateRangeMenu,
  type DateRangeValue,
} from '../../shared/ui/inputs/DateRangeMenu';
import { FilterBar } from '../../shared/ui/inputs/FilterBar';
import { FilterSelect } from '../../shared/ui/inputs/FilterSelect';
import { ListHeader } from '../../shared/ui/page/PageHeader';
import { DataTable } from '../../shared/ui/table/DataTable';
import { Pagination } from '../../shared/ui/table/Pagination';
import { adminAccountsKey } from '../reports/reportQueries';
import { usePageTitle } from '../shell/usePageTitle';
import { AUDIT_COLUMNS, AuditDetail } from './auditColumns';
import { auditKeys } from './auditQueries';
import styles from './AuditLogPage.module.css';

const ACTION_OPTIONS = actionOptions();
const PRESETS = (['today', '7d', '30d'] as const).map((value) => ({
  value,
  label: RANGE_LABEL[value],
}));

// S-ADM-LOG-01 · Nhật ký (REQ-ADMIN-06). No search box: a person's history is on their page.
export function AuditLogPage() {
  usePageTitle('Nhật ký');
  const list = useListQuery('audit-logs', AUDIT_DEFAULTS);
  const [params] = useSearchParams();
  // Any change of filter or page writes the URL afresh, so `entry` goes with it (spec).
  const entry = entryOf(params.get('entry'));

  const admins = useQuery({
    queryKey: adminAccountsKey,
    queryFn: () => adminAudit.admins(),
    staleTime: 5 * 60_000,
  });
  const view = auditViewOf(list.filters);
  // An admin id the menu does not know is a bad link: everyone, as for any bad value.
  if (
    admins.data &&
    view.actor.startsWith('admin:') &&
    !admins.data.admins.some((a) => `admin:${a.id}` === view.actor)
  )
    view.actor = 'all';

  const page = useQuery({
    queryKey: auditKeys.list(
      auditParams(view, list.page, list.pageSize, entry),
    ),
    queryFn: ({ queryKey }) => adminAudit.list(queryKey[3]),
  });
  const data = page.data;
  const filtered =
    view.actor !== 'all' ||
    view.action.length > 0 ||
    view.range !== 'all' ||
    !!view.from;
  const state = page.isPending
    ? 'loading'
    : page.isError
      ? 'error'
      : data!.total === 0
        ? 'empty'
        : 'ready';

  const time: DateRangeValue = view.from
    ? { days: { from: view.from, to: view.to } }
    : { preset: view.range };

  return (
    <div className={styles.page}>
      <ListHeader title="Nhật ký" />
      <p className={styles.intro}>
        Ghi các việc admin và hệ thống làm. Việc người quản lý server xử lý báo
        cáo xem ở{' '}
        <Link to="/reports?tab=handled" className={styles.introLink}>
          Báo cáo › Đã xử lý
        </Link>
        .
      </p>
      <FilterBar
        filtered={filtered}
        onClearFilters={list.clearFilters}
        found={
          data && filtered ? { count: data.total, noun: 'mục nhật ký' } : null
        }
      >
        <FilterSelect
          label="Người làm"
          options={actorOptions(admins.data?.admins ?? [])}
          value={view.actor}
          defaultValue="all"
          search={{ placeholder: 'Tìm người làm', noun: 'người làm' }}
          onChange={(v) => list.setFilter('actor', v)}
        />
        <FilterSelect
          multiple
          label="Hành động"
          options={ACTION_OPTIONS}
          value={view.action}
          onChange={(v) => list.setFilter('action', v)}
        />
        <DateRangeMenu
          label="Thời gian"
          presets={[{ value: 'all', label: RANGE_LABEL.all }, ...PRESETS]}
          value={time}
          defaultPreset="all"
          text={rangeText(view)}
          onChange={(v) =>
            list.setFilters(
              'days' in v
                ? { range: 'all', from: v.days.from, to: v.days.to }
                : { range: v.preset, from: '', to: '' },
            )
          }
        />
      </FilterBar>
      <DataTable<AdminAuditItem>
        caption="Nhật ký quản trị"
        columns={AUDIT_COLUMNS}
        rows={data?.items ?? []}
        rowKey={(i) => i.id}
        state={state}
        detail={(i) => <AuditDetail item={i} />}
        openKey={data?.entry ?? undefined}
        errorText="Không tải được nhật ký."
        empty={
          filtered
            ? {
                icon: SearchX,
                text: 'Không có mục nhật ký nào khớp bộ lọc.',
                action: { label: 'Xóa bộ lọc', onClick: list.clearFilters },
              }
            : { icon: ScrollText, text: 'Chưa có mục nhật ký nào.' }
        }
        onRetry={() => void page.refetch()}
      />
      {state === 'ready' && (
        <Pagination
          page={data!.page}
          pageSize={list.pageSize}
          total={data!.total}
          noun="mục nhật ký"
          onPage={list.setPage}
          onPageSize={list.setPageSize}
        />
      )}
    </div>
  );
}

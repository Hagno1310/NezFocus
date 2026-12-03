import {
  Ban,
  CircleCheck,
  CircleDashed,
  History,
  SearchX,
  Server,
  Trash2,
  Users,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { useListQuery } from '../../shared/list/listQuery';
import { Button } from '../../shared/ui/Button';
import {
  DecisionPanel,
  type ConfirmButton,
} from '../../shared/ui/decision/DecisionPanel';
import {
  initialDecision,
  type DecisionAction,
  type DecisionState,
} from '../../shared/ui/decision/decisionState';
import { DecisionInfo } from '../../shared/ui/decision/Receipt';
import type { ReceiptProps } from '../../shared/ui/decision/Receipt';
import { AdminDialog } from '../../shared/ui/dialog/AdminDialog';
import { FilterBar } from '../../shared/ui/inputs/FilterBar';
import { dayField } from '../../shared/ui/inputs/dateRange';
import {
  DateRangeMenu,
  type DateRangeValue,
} from '../../shared/ui/inputs/DateRangeMenu';
import { FilterSelect } from '../../shared/ui/inputs/FilterSelect';
import { SearchInput } from '../../shared/ui/inputs/SearchInput';
import { SegmentFilter } from '../../shared/ui/inputs/SegmentFilter';
import { Chart } from '../../shared/ui/chart/Chart';
import {
  ChartBlock,
  Legend,
  MiniTitle,
  PlotSkeleton,
} from '../../shared/ui/chart/ChartBlock';
import { ChartTable } from '../../shared/ui/chart/ChartTable';
import { KpiTable } from '../../shared/ui/chart/KpiTable';
import { StatStrip } from '../../shared/ui/stats/StatStrip';
import {
  axisTicks,
  kpiView,
  labelledColumns,
  pointTitle,
  rowDate,
} from '../../domain/overview/overviewText';
import { WORLD_A } from '../../domain/overview/overviewFixture';
import { KeyValueStrip } from '../../shared/ui/page/KeyValueStrip';
import {
  CasePager,
  ChipStatus,
  DetailHeader,
  ListHeader,
  PageTabs,
} from '../../shared/ui/page/PageHeader';
import {
  MonoCell,
  NumberCell,
  PersonCell,
  StatusCell,
  TextCell,
} from '../../shared/ui/table/cells';
import {
  DataTable,
  type Column,
  type TableState,
} from '../../shared/ui/table/DataTable';
import { Pagination } from '../../shared/ui/table/Pagination';
import { usePageTitle } from '../shell/usePageTitle';
import styles from './UiGallery.module.css';

// Dev only (P4-A3.5 #173): every shared component of the admin web with its states, to set
// beside the boards C-43…C-47, C-50…C-53. Theme follows the account menu.
export function UiGallery() {
  usePageTitle('UI Gallery');
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>UI Gallery</h1>
      <p className={styles.note}>
        Đặt cạnh board C-43…C-47, C-50…C-53. Đổi theme ở menu tài khoản. Dữ liệu
        là giả.
      </p>
      <TableSection />
      <HeaderSection />
      <StripSection />
      <StatSection />
      <ChartSection />
      <DecisionSection />
      <DialogSection />
    </div>
  );
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className={styles.sectionTitle}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.cell}>
      <span className={styles.cellLabel}>{label}</span>
      {children}
    </div>
  );
}

// ——— C-43 DataTable, C-44 Pagination, C-45 FilterBar ———

type User = {
  id: string;
  username: string;
  email: string;
  status: 'active' | 'suspended' | 'banned' | 'pending_deletion';
  reports: number;
  joined: string;
};

const USERS: User[] = Array.from({ length: 137 }, (_, i) => {
  const names = [
    'khanh.le',
    'an.nguyen',
    'binh.tran',
    'chi.pham',
    'dung.vo',
    'giang.do',
  ];
  const status = (
    [
      'active',
      'active',
      'active',
      'suspended',
      'active',
      'pending_deletion',
      'banned',
    ] as const
  )[i % 7]!;
  return {
    id: String(1000 + i),
    username: `${names[i % names.length]}${i >= names.length ? i : ''}`,
    email: `${names[i % names.length]}${i}@student.ptit.edu.vn`,
    status,
    reports: (i * 7) % 5,
    joined: `${String((i % 28) + 1).padStart(2, '0')}/09/2026`,
  };
});

const STATUS_TEXT = {
  active: { text: 'Hoạt động' },
  suspended: { text: 'Bị khóa tới 25/10/2026', kind: 'suspended' },
  banned: { text: 'Bị khóa vĩnh viễn', kind: 'banned' },
  pending_deletion: { text: 'Chờ xóa tới 30/10/2026', kind: 'pendingDeletion' },
} as const;

const USER_COLUMNS: Column<User>[] = [
  {
    key: 'username',
    header: 'Người dùng',
    cell: (u) => <PersonCell name={u.username} />,
    width: 220,
  },
  {
    key: 'email',
    header: 'Email',
    cell: (u) => <TextCell secondary>{u.email}</TextCell>,
    hideNarrow: true,
  },
  {
    key: 'status',
    header: 'Trạng thái',
    cell: (u) => {
      const s = STATUS_TEXT[u.status];
      return (
        <StatusCell kind={'kind' in s ? s.kind : undefined}>
          {s.text}
        </StatusCell>
      );
    },
    width: 220,
  },
  {
    key: 'reports',
    header: 'Bị báo cáo',
    cell: (u) => <NumberCell value={u.reports} />,
    align: 'end',
    sortable: true,
    width: 120,
  },
  {
    key: 'joined',
    header: 'Tham gia',
    cell: (u) => <MonoCell>{u.joined}</MonoCell>,
    sortable: true,
    width: 140,
  },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'Tất cả' },
  { value: 'active', label: 'Hoạt động' },
  { value: 'suspended', label: 'Bị khóa' },
  { value: 'pending_deletion', label: 'Chờ xóa' },
];

const REASONS = [
  { value: 'spam', label: 'Spam' },
  { value: 'harassment', label: 'Quấy rối' },
  { value: 'scam', label: 'Lừa đảo' },
  { value: 'nsfw', label: 'Nội dung người lớn' },
  { value: 'other', label: 'Khác' },
];

const ACTORS = [
  { value: 'all', label: 'Mọi người' },
  { value: 'hieu', label: 'Hiếu', group: 'Admin' },
  { value: 'hoang', label: 'Hoàng', group: 'Admin' },
  { value: 'binh.tran', label: 'binh.tran', group: 'Người quản lý server' },
  { value: 'giang.do', label: 'giang.do', group: 'Người quản lý server' },
  {
    value: 'triet',
    label: 'Triết',
    group: 'Người quản lý server',
    suffix: '(đã vô hiệu hóa)',
  },
  { value: 'cli', label: 'Người vận hành (CLI)' },
];

const TIME_PRESETS = [
  { value: 'all', label: 'Mọi lúc' },
  { value: 'today', label: 'Hôm nay' },
  { value: '7d', label: '7 ngày qua' },
  { value: '30d', label: '30 ngày qua' },
];

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

function TableSection() {
  const list = useListQuery('dev-users', {
    sort: 'joined',
    dir: 'desc',
    filters: { status: 'all', reason: [], actor: 'all', time: 'all' },
  });
  const [state, setState] = useState<TableState>('ready');
  const status = list.filters.status as string;
  const [from, to] = String(list.filters.time).split('~');
  const time: DateRangeValue =
    from && to ? { days: { from, to } } : { preset: from ?? 'all' };

  const matching = USERS.filter(
    (u) =>
      (status === 'all' || u.status === status) &&
      (!list.q || fold(`${u.username} ${u.email}`).includes(fold(list.q))),
  ).sort((a, b) => {
    const by =
      list.sort === 'reports'
        ? a.reports - b.reports
        : a.id.localeCompare(b.id);
    return list.dir === 'asc' ? by : -by;
  });
  const rows = matching.slice(
    (list.page - 1) * list.pageSize,
    list.page * list.pageSize,
  );
  const shown: TableState =
    state === 'ready' && rows.length === 0 ? 'empty' : state;
  const visibleRows = shown === 'empty' ? [] : rows;

  return (
    <Section
      id="table"
      title="C-43 DataTable · C-44 Pagination · C-45 FilterBar"
    >
      <SegmentFilter
        label="Trạng thái của bảng mẫu"
        options={[
          { value: 'ready', label: 'ready' },
          { value: 'loading', label: 'loading' },
          { value: 'empty', label: 'empty' },
          { value: 'error', label: 'error' },
        ]}
        value={state}
        onChange={(v) => setState(v as TableState)}
      />
      <FilterBar
        filtered={list.filtered}
        onClearFilters={list.clearFilters}
        found={
          list.q || list.filtered
            ? { count: matching.length, noun: 'người dùng' }
            : null
        }
      >
        <SearchInput
          label="Tìm người dùng"
          placeholder="Tìm username, tên hoặc email"
          value={list.search}
          onChange={list.setSearch}
        />
        <SegmentFilter
          label="Lọc theo trạng thái"
          options={STATUS_OPTIONS}
          value={status}
          onChange={(v) => list.setFilter('status', v)}
        />
        <FilterSelect
          multiple
          label="Lý do"
          options={REASONS}
          value={list.filters.reason as string[]}
          onChange={(v) => list.setFilter('reason', v)}
        />
        <FilterSelect
          label="Người làm"
          options={ACTORS}
          value={list.filters.actor as string}
          defaultValue="all"
          search={{ placeholder: 'Tìm người làm', noun: 'người làm' }}
          onChange={(v) => list.setFilter('actor', v)}
        />
        <DateRangeMenu
          label="Thời gian"
          presets={TIME_PRESETS}
          value={time}
          defaultPreset="all"
          text={
            'days' in time
              ? `${dayField(time.days.from)} – ${dayField(time.days.to)}`
              : (TIME_PRESETS.find((p) => p.value === time.preset)?.label ?? '')
          }
          onChange={(v) =>
            list.setFilter(
              'time',
              'days' in v ? `${v.days.from}~${v.days.to}` : v.preset,
            )
          }
        />
      </FilterBar>
      <DataTable
        caption="Danh sách người dùng mẫu"
        columns={USER_COLUMNS}
        rows={visibleRows}
        rowKey={(u) => u.id}
        state={shown}
        rowHref={(u) => `/dev/ui?user=${u.id}#table`}
        selectedKey={rows[1]?.id}
        sort={list.sort}
        dir={list.dir}
        onSort={list.setSort}
        empty={{
          icon: SearchX,
          text: list.q
            ? `Không có người dùng nào khớp “${list.q}”`
            : 'Không có người dùng nào',
          action: list.q
            ? { label: 'Xóa tìm kiếm', onClick: () => list.setSearch('') }
            : list.filtered
              ? { label: 'Xóa bộ lọc', onClick: list.clearFilters }
              : undefined,
        }}
        onRetry={() => setState('ready')}
      />
      <Pagination
        page={list.page}
        pageSize={list.pageSize}
        total={state === 'ready' ? matching.length : 0}
        noun="người dùng"
        onPage={list.setPage}
        onPageSize={list.setPageSize}
      />
      <Cell label="detail (Nhật ký: hàng mở khối chi tiết tại chỗ)">
        <DataTable
          caption="Nhật ký mẫu"
          columns={[
            {
              key: 'at',
              header: 'Lúc',
              cell: (r: { id: string; at: string; what: string }) => (
                <MonoCell>{r.at}</MonoCell>
              ),
              width: 160,
            },
            {
              key: 'what',
              header: 'Hành động',
              cell: (r) => <TextCell>{r.what}</TextCell>,
            },
          ]}
          rows={[
            {
              id: 'a',
              at: '18/10/2026 20:12',
              what: 'Hiếu đã khóa khanh.le 7 ngày và xóa tin',
            },
            {
              id: 'b',
              at: '18/10/2026 19:40',
              what: 'Hoàng đã bỏ qua 2 báo cáo về an.nguyen',
            },
          ]}
          rowKey={(r) => r.id}
          detail={(r) => <TextCell wrap>Chi tiết của {r.what}.</TextCell>}
        />
      </Cell>
      <Cell label="Cell/status (STATUS trong cells.tsx) · Cell/number">
        <div className={styles.statusGrid}>
          <StatusCell>Hoạt động</StatusCell>
          {(
            [
              ['suspended', 'Bị khóa tới 25/10/2026'],
              ['banned', 'Bị khóa vĩnh viễn'],
              ['pendingDeletion', 'Chờ xóa tới 30/10/2026'],
              ['waiting', 'Đang chờ'],
              ['overdue', 'Quá 24 giờ'],
              ['handled', 'Đã xử lý'],
              ['adminOnly', 'Chỉ admin'],
              ['moderated', 'Có người quản lý server'],
            ] as const
          ).map(([kind, text]) => (
            <StatusCell key={kind} kind={kind}>
              {text}
            </StatusCell>
          ))}
          <NumberCell value={2} />
          <NumberCell value={0} />
          <NumberCell value={1284} />
        </div>
      </Cell>
      <Cell label="Pagination · 1 trang · 12 trang">
        <Pagination
          page={1}
          pageSize={25}
          total={18}
          noun="server"
          onPage={() => {}}
          onPageSize={() => {}}
        />
        <Pagination
          page={6}
          pageSize={25}
          total={290}
          noun="việc"
          onPage={() => {}}
          onPageSize={() => {}}
        />
      </Cell>
    </Section>
  );
}

// ——— C-46 PageHeader, CasePager ———

function HeaderSection() {
  const [at, setAt] = useState(3);
  return (
    <Section id="header" title="C-46 PageHeader · CasePager">
      <Cell label="list">
        <ListHeader
          title="Người dùng"
          actions={
            <Button size="S" variant="secondary">
              Xuất CSV
            </Button>
          }
        />
      </Cell>
      <Cell label="tabs (W1)">
        <PageTabs
          label="Phạm vi báo cáo"
          tabs={[
            { to: '/dev/ui', label: 'Đang chờ', end: true },
            { to: '/dev/ui/da-xu-ly', label: 'Đã xử lý' },
          ]}
        />
      </Cell>
      <Cell label="detail · case (J / K đổi việc)">
        <DetailHeader
          back={{ to: '/dev/ui', label: 'Báo cáo' }}
          pager={
            <CasePager
              index={at}
              total={12}
              onPrev={() => setAt((n) => n - 1)}
              onNext={() => setAt((n) => n + 1)}
            />
          }
          code={`#${54 + at}`}
          title="Tin nhắn trong Ôn thi Giải tích 2"
          status={<ChipStatus icon={CircleDashed}>Đang chờ</ChipStatus>}
        />
      </Cell>
      <Cell label="detail · handled, first / last case">
        <DetailHeader
          back={{ to: '/dev/ui', label: 'Báo cáo' }}
          pager={
            <CasePager
              index={1}
              total={1}
              onPrev={() => {}}
              onNext={() => {}}
            />
          }
          code="#57"
          title="Hồ sơ của người dùng có tên hiển thị rất dài để xem tiêu đề xuống hai dòng mà không bị cắt"
          status={
            <ChipStatus icon={CircleCheck} iconClass={styles.success}>
              Đã xử lý
            </ChipStatus>
          }
        />
      </Cell>
      <Cell label="detail · server (W2)">
        <DetailHeader
          back={{ to: '/dev/ui', label: 'Server' }}
          leading={
            <span className={styles.serverIcon} aria-hidden>
              <Server size={20} />
            </span>
          }
          title="Chợ tài liệu K22"
          status={<ChipStatus>Hoạt động</ChipStatus>}
        />
      </Cell>
    </Section>
  );
}

// ——— C-47 KeyValueStrip ———

function StripSection() {
  return (
    <Section id="strip" title="C-47 KeyValueStrip">
      <Cell label="≤ 5 ô: chia đều">
        <KeyValueStrip
          items={[
            { label: 'Nơi', value: '#hoi-dap', sub: 'Ôn thi Giải tích 2' },
            {
              label: 'Báo cáo đầu tiên',
              value: '18/10/2026',
              sub: 'lúc 20:07',
            },
            { label: 'Số báo cáo', value: 2, kind: 'number' },
            {
              label: 'Ai xử lý được',
              value: 'Admin và người quản lý server',
              icon: Users,
              sub: 'Ai xử lý trước thì việc đóng ở cả hai',
              dropSubNarrow: true,
            },
          ]}
        />
      </Cell>
      <Cell label="≥ 6 ô: rộng theo chữ, giãn đều">
        <KeyValueStrip
          items={[
            { label: 'Email', value: 'khanh.le@student.ptit.edu.vn' },
            { label: 'Tham gia', value: '02/09/2026' },
            { label: 'Server', value: 4, kind: 'number' },
            { label: 'Bị báo cáo', value: 7, kind: 'number' },
            { label: 'Bị xử lý', value: 1, kind: 'number' },
            {
              label: 'Hoạt động gần nhất',
              value: '2 giờ trước',
              hideNarrow: true,
            },
          ]}
        />
      </Cell>
    </Section>
  );
}

// ——— C-50 DecisionPanel ———

const MESSAGE_ACTIONS: DecisionAction[] = [
  { id: 'dismiss', label: 'Bỏ qua', fields: ['note'] },
  { id: 'delete_message', label: 'Xóa tin', fields: ['note'] },
  {
    id: 'suspend',
    label: 'Khóa tài khoản',
    fields: ['duration', 'reason', 'deleteMessage', 'message', 'note'],
  },
];

const PROFILE_ACTIONS: DecisionAction[] = [
  { id: 'dismiss', label: 'Bỏ qua', fields: ['note'] },
  {
    id: 'reset_profile',
    label: 'Đặt lại hồ sơ',
    fields: ['reason', 'message', 'note'],
    disabledReason: 'Tài khoản đang chờ xóa',
  },
  {
    id: 'suspend',
    label: 'Khóa tài khoản',
    fields: ['duration', 'reason', 'message', 'note'],
    disabledReason: 'Tài khoản đang chờ xóa',
  },
];

const DURATIONS = [
  { value: '1d', label: '1 ngày' },
  { value: '7d', label: '7 ngày' },
  { value: '30d', label: '30 ngày' },
  { value: 'permanent', label: 'Vĩnh viễn' },
];

const DURATION_WORD: Record<string, string> = {
  '1d': '1 ngày',
  '7d': '7 ngày',
  '30d': '30 ngày',
};

const TEXT = {
  reason: 'Lý do khanh.le sẽ thấy',
  missingReason: 'Chọn lý do khanh.le sẽ thấy',
  message: 'Lời nhắn cho khanh.le (không bắt buộc)',
  messagePlaceholder: 'khanh.le sẽ thấy lời nhắn này dưới dòng lý do',
  deleteMessage: 'Xóa luôn tin bị báo cáo',
};

// C-50 Luật: the label says the whole consequence and follows every change.
function confirmFor(state: DecisionState): ConfirmButton {
  const andDelete = state.deleteMessage ? ' và xóa tin' : '';
  switch (state.action) {
    case 'dismiss':
      return { label: 'Bỏ qua 2 báo cáo', tone: 'primary' };
    case 'delete_message':
      return { label: 'Xóa tin của khanh.le', tone: 'danger' };
    case 'reset_profile':
      return { label: 'Đặt lại hồ sơ của khanh.le', tone: 'danger' };
    default:
      return state.duration === 'permanent'
        ? { label: `Khóa vĩnh viễn khanh.le${andDelete}`, tone: 'danger' }
        : {
            label: `Khóa khanh.le ${DURATION_WORD[state.duration ?? '7d']}${andDelete}`,
            tone: 'danger',
          };
  }
}

const RECEIPT: ReceiptProps = {
  sentence: 'Hiếu đã khóa khanh.le 7 ngày và xóa tin',
  facts: [
    { label: 'Lúc', value: '18/10/2026 20:12', mono: true },
    { label: 'Lý do', value: 'Lừa đảo' },
    {
      label: 'Lời nhắn',
      value: '“Bán đề thi trong nhóm học là vi phạm quy tắc.”',
    },
    { label: 'Ghi chú' },
  ],
  logHref: '/dev/ui#decision',
};

function PanelDemo({
  label,
  start,
  actions = MESSAGE_ACTIONS,
  submitting,
  error,
  receipt,
  info,
  live = false,
}: {
  label: string;
  start: Partial<DecisionState>;
  actions?: DecisionAction[];
  submitting?: boolean;
  error?: boolean;
  receipt?: ReceiptProps;
  info?: ReactNode;
  live?: boolean; // the first panel goes through the whole flow
}) {
  const fresh = () => ({
    ...initialDecision({ reason: 'scam', duration: '7d', deleteMessage: true }),
    ...start,
  });
  const [state, setState] = useState<DecisionState>(fresh);
  const [phase, setPhase] = useState<'idle' | 'sending' | 'failed' | 'done'>(
    'idle',
  );
  const [failNext, setFailNext] = useState(false);
  const [asking, setAsking] = useState(false);

  const send = () => {
    setAsking(false);
    setPhase('sending');
    setTimeout(() => {
      setPhase(failNext ? 'failed' : 'done');
      setFailNext(false);
    }, 1200);
  };

  const doneReceipt: ReceiptProps | undefined =
    phase === 'done'
      ? {
          ...RECEIPT,
          sentence: `Hiếu đã ${confirmFor(state).label.toLocaleLowerCase('vi')}`,
          next: (
            <Button
              size="M"
              block
              onClick={() => {
                setState(fresh());
                setPhase('idle');
              }}
            >
              Sang việc #58
            </Button>
          ),
        }
      : receipt;

  return (
    <div className={styles.panelCell}>
      <span className={styles.cellLabel}>{label}</span>
      {live && (
        <label className={styles.devToggle}>
          <input
            type="checkbox"
            checked={failNext}
            onChange={(e) => setFailNext(e.target.checked)}
          />
          Lần gửi sau lỗi
        </label>
      )}
      <div className={styles.panelBox}>
        <DecisionPanel
          actions={actions}
          state={state}
          onChange={setState}
          onConfirm={() =>
            state.duration === 'permanent' && state.action === 'suspend'
              ? setAsking(true)
              : send()
          }
          confirm={confirmFor(state)}
          text={TEXT}
          durations={DURATIONS}
          reasons={REASONS}
          subject={
            <div className={styles.subject}>
              khanh.le · SubjectCard (C-49, làm ở #178)
            </div>
          }
          info={info}
          durationNote={
            live && state.action === 'suspend' ? (
              <DecisionInfo>
                khanh.le đang bị khóa tới 25/10/2026 20:12. Khóa mới thay thời
                hạn này.
              </DecisionInfo>
            ) : undefined
          }
          submitting={submitting ?? phase === 'sending'}
          error={error ?? phase === 'failed'}
          receipt={doneReceipt}
        />
      </div>
      {asking && (
        <AdminDialog
          title="Khóa vĩnh viễn khanh.le?"
          confirm={{ label: 'Khóa vĩnh viễn', tone: 'danger', icon: Ban }}
          onConfirm={send}
          onClose={() => setAsking(false)}
        >
          <p>khanh.le không đăng nhập được nữa cho tới khi admin mở khóa.</p>
          {state.deleteMessage && <p>Tin bị báo cáo cũng bị xóa.</p>}
        </AdminDialog>
      )}
    </div>
  );
}

function DecisionSection() {
  return (
    <Section id="decision" title="C-50 DecisionPanel">
      <div className={styles.panels}>
        <PanelDemo
          label="đi hết luồng (chọn, gửi, biên nhận)"
          start={{}}
          live
        />
        <PanelDemo label="empty" start={{}} />
        <PanelDemo label="dismiss" start={{ action: 'dismiss' }} />
        <PanelDemo
          label="delete-message"
          start={{ action: 'delete_message' }}
        />
        <PanelDemo
          label="suspend · permanent"
          start={{ action: 'suspend', duration: 'permanent' }}
        />
        <PanelDemo
          label="reset-profile (đối tượng hồ sơ)"
          start={{ action: 'reset_profile' }}
          actions={PROFILE_ACTIONS.map((a) => ({
            ...a,
            disabledReason: undefined,
          }))}
        />
        <PanelDemo
          label="missing-reason"
          start={{ action: 'suspend', reason: null, missingReason: true }}
        />
        <PanelDemo
          label="submitting"
          start={{ action: 'suspend' }}
          submitting
        />
        <PanelDemo label="error" start={{ action: 'suspend' }} error />
        <PanelDemo
          label="receipt"
          start={{ action: 'suspend' }}
          receipt={{
            ...RECEIPT,
            next: (
              <Button size="M" block>
                Sang việc #58
              </Button>
            ),
          }}
        />
        <PanelDemo
          label="receipt · by-other (40901)"
          start={{}}
          receipt={{
            sentence: 'Người quản lý server binh.tran đã bỏ qua',
            byOther: true,
            facts: [{ label: 'Lúc', value: '18/10/2026 20:11', mono: true }],
            line: 'Việc đã được xử lý trước khi bạn xác nhận.',
            logHref: '/dev/ui#decision',
            next: (
              <Button size="M" variant="secondary" block>
                Về hàng đợi
              </Button>
            ),
          }}
        />
        <PanelDemo
          label="pending-deletion · DP info"
          start={{}}
          actions={PROFILE_ACTIONS}
          info={
            <DecisionInfo icon={History}>
              Đã khôi phục lựa chọn bạn đang làm dở trước khi phiên đăng nhập
              kết thúc.
            </DecisionInfo>
          }
        />
      </div>
    </Section>
  );
}

// ——— C-53 AdminDialog ———

function DialogSection() {
  const [params, setParams] = useSearchParams();
  const open = params.get('dialog');
  const [submitting, setSubmitting] = useState(false);
  const show = (name: string | null) =>
    setParams(
      (p) => {
        const next = new URLSearchParams(p);
        if (name) next.set('dialog', name);
        else next.delete('dialog');
        return next;
      },
      { replace: true },
    );
  const close = () => {
    setSubmitting(false);
    show(null);
  };
  const slowly = () => {
    setSubmitting(true);
    setTimeout(close, 1500);
  };

  return (
    <Section id="dialog" title="C-53 AdminDialog">
      <div className={styles.row}>
        <Button size="S" variant="secondary" onClick={() => show('confirm')}>
          confirm
        </Button>
        <Button size="S" variant="secondary" onClick={() => show('type-name')}>
          type-name
        </Button>
        <Button size="S" variant="secondary" onClick={() => show('discard')}>
          discard
        </Button>
        <Button size="S" variant="secondary" onClick={() => show('error')}>
          error
        </Button>
        <Button size="S" variant="secondary" onClick={() => show('long')}>
          tiêu đề 2 dòng
        </Button>
      </div>
      {open === 'long' && (
        <AdminDialog
          variant="type-name"
          name="Nhóm ôn thi cuối kỳ Giải tích 2 và Đại số tuyến tính K22"
          title="Gỡ server Nhóm ôn thi cuối kỳ Giải tích 2 và Đại số tuyến tính K22?"
          confirm={{ label: 'Gỡ server', tone: 'danger', icon: Trash2 }}
          onConfirm={slowly}
          onClose={close}
        >
          <p>58 thành viên mất server này ngay. Không khôi phục được.</p>
        </AdminDialog>
      )}
      {open === 'confirm' && (
        <AdminDialog
          title="Khóa vĩnh viễn khanh.le?"
          confirm={{ label: 'Khóa vĩnh viễn', tone: 'danger', icon: Ban }}
          submitting={submitting}
          onConfirm={slowly}
          onClose={close}
        >
          <p>khanh.le không đăng nhập được nữa cho tới khi admin mở khóa.</p>
          <p>
            khanh.le là Owner của Chợ tài liệu K22. Quyền Owner tự chuyển cho
            thành viên có vai trò cao nhất, và không trả lại khi mở khóa.
          </p>
          <p>Tin bị báo cáo cũng bị xóa.</p>
        </AdminDialog>
      )}
      {open === 'type-name' && (
        <AdminDialog
          variant="type-name"
          name="Chợ tài liệu K22"
          title="Gỡ server Chợ tài liệu K22?"
          confirm={{ label: 'Gỡ server', tone: 'danger', icon: Trash2 }}
          submitting={submitting}
          onConfirm={slowly}
          onClose={close}
        >
          <p>
            41 thành viên mất server này ngay. Phòng học và cuộc gọi đang diễn
            ra trong server kết thúc. Không khôi phục được.
          </p>
          <p>khanh.le (Owner) nhận thông báo và email kèm lý do.</p>
        </AdminDialog>
      )}
      {open === 'discard' && (
        <AdminDialog
          variant="discard"
          title="Bỏ lời nhắn đang viết?"
          cancelLabel="Ở lại"
          confirm={{ label: 'Bỏ và sang việc', tone: 'primary' }}
          onConfirm={close}
          onClose={close}
        >
          <p>Lời nhắn và ghi chú bạn đã gõ cho #57 sẽ mất.</p>
        </AdminDialog>
      )}
      {open === 'error' && (
        <AdminDialog
          title="Khóa vĩnh viễn khanh.le?"
          confirm={{ label: 'Khóa vĩnh viễn', tone: 'danger', icon: Ban }}
          error
          onConfirm={slowly}
          onClose={close}
        >
          <p>khanh.le không đăng nhập được nữa cho tới khi admin mở khóa.</p>
        </AdminDialog>
      )}
      <p className={styles.note}>
        Esc, “Hủy”, bấm nền hoặc Back của trình duyệt đóng dialog; Tab chỉ chạy
        trong dialog.
      </p>
    </Section>
  );
}

// ——— C-51 StatStrip, C-52 biểu đồ và KpiTable (W3) ———

function StatSection() {
  return (
    <Section id="stats" title="C-51 StatStrip">
      <Cell label="default · link · zero">
        <StatStrip
          items={[
            {
              label: 'Người dùng mới',
              value: 3,
              unit: 'hôm nay',
              sub: '13 trong 7 ngày',
              to: '/users',
              action: 'Mở danh sách người dùng',
            },
            { label: 'Người hoạt động', value: 214, sub: 'trong 7 ngày' },
            {
              label: 'Phút học',
              value: 456,
              unit: 'giờ',
              sub: '27.390 phút trong 7 ngày',
            },
            { label: 'Cần admin xử lý', value: 0, sub: '0 đang chờ tất cả' },
          ]}
        />
      </Cell>
      <Cell label="loading">
        <StatStrip
          items={['Người dùng mới', 'Người hoạt động', 'Phút học'].map(
            (label) => ({ label, value: null }),
          )}
        />
      </Cell>
    </Section>
  );
}

function ChartSection() {
  const o = WORLD_A;
  const [table, setTable] = useState(false);
  const tip = (name: string, pick: (i: number) => number) => (i: number) => ({
    title: pointTitle(o.points[i]!, o),
    rows: [{ name, value: pick(i), unit: 'người' }],
  });
  const active = o.points.map((p) => p.active_users);
  const fresh = o.points.map((p) => p.new_users);
  return (
    <Section id="charts" title="C-52 Biểu đồ, KpiTable">
      <Cell label="ChartBlock · LineChart · ColumnChart · table">
        <ChartBlock
          title="Người dùng"
          range="20/09 – 19/10/2026"
          table={table}
          onToggle={() => setTable(!table)}
        >
          {table ? (
            <ChartTable
              caption="Người dùng mỗi ngày"
              columns={['Ngày', 'Người hoạt động', 'Người dùng mới']}
              rows={[...o.points]
                .reverse()
                .map((p) => [rowDate(p, o), p.active_users, p.new_users])}
              height={308}
            />
          ) : (
            <>
              <MiniTitle>Người hoạt động mỗi ngày</MiniTitle>
              <Chart
                kind="line"
                series={[active]}
                ticks={axisTicks(Math.max(...active))}
                height={112}
                endLabel
                label="Người hoạt động mỗi ngày"
                tooltip={tip('Người hoạt động', (i) => active[i]!)}
              />
              <MiniTitle>Người dùng mới mỗi ngày</MiniTitle>
              <Chart
                kind="column"
                series={[fresh]}
                ticks={axisTicks(Math.max(...fresh), 2)}
                height={48}
                xLabels={labelledColumns(o)}
                endLabel
                label="Người dùng mới mỗi ngày"
                tooltip={tip('Người dùng mới', (i) => fresh[i]!)}
              />
            </>
          )}
        </ChartBlock>
      </Cell>
      <Cell label="StackedColumnChart (rê chuột: ChartTooltip)">
        <ChartBlock
          title="Phút học"
          range="20/09 – 19/10/2026"
          onToggle={() => {}}
        >
          <div>
            <Legend
              unit="giờ"
              items={[
                { label: 'Học nhóm', swatch: 'solid' },
                { label: 'Học một mình', swatch: 'hollow' },
              ]}
            />
            <Chart
              kind="stacked"
              series={[
                o.points.map((p) => p.room_minutes),
                o.points.map((p) => p.solo_minutes),
              ]}
              ticks={[0, 25, 50, 75]}
              perTick={60}
              height={150}
              xLabels={labelledColumns(o)}
              label="Phút học mỗi ngày"
              tooltip={(i) => ({
                title: pointTitle(o.points[i]!, o),
                rows: [
                  {
                    name: 'Học nhóm',
                    value: o.points[i]!.room_minutes,
                    unit: 'phút',
                    swatch: 'solid',
                  },
                  {
                    name: 'Học một mình',
                    value: o.points[i]!.solo_minutes,
                    unit: 'phút',
                    swatch: 'hollow',
                  },
                ],
              })}
            />
          </div>
        </ChartBlock>
      </Cell>
      <Cell label="loading">
        <ChartBlock title="Phút học" range="20/09 – 19/10/2026">
          <PlotSkeleton height={221} />
        </ChartBlock>
      </Cell>
      <div className={styles.row}>
        <Cell label="KpiTable · Đạt · Chưa đạt · Theo dõi · Chưa đủ dữ liệu">
          <div style={{ width: 360 }}>
            <KpiTable
              scope="Tính trên 16 người dùng tạo từ 20/09/2026 đến 19/10/2026."
              items={o.kpi.items.map((k) =>
                kpiView(
                  k.key === 'd7_retention'
                    ? {
                        ...k,
                        numerator: 0,
                        denominator: 0,
                        value: null,
                        insufficient: true,
                      }
                    : k,
                ),
              )}
            />
          </div>
        </Cell>
        <Cell label="KpiTable · loading">
          <div style={{ width: 360 }}>
            <KpiTable scope={null} items={null} />
          </div>
        </Cell>
      </div>
    </Section>
  );
}

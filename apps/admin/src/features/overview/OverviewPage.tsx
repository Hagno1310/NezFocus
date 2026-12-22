import type {
  AdminOverview,
  AdminOverviewPoint,
  AdminOverviewRange,
} from '@nezfocus/shared';
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { OctagonX, RotateCw } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { adminOverview, serverClockOffset } from '../../data/repositories';
import {
  axisTicks,
  bucketColumn,
  chartSummary,
  hoursOf,
  kpiView,
  labelledColumns,
  perBucket,
  pointTitle,
  RANGE_DAYS,
  RANGE_OPTIONS,
  rangeOf,
  rangeText,
  rowDate,
  updatedText,
  windowOf,
} from '../../domain/overview/overviewText';
import { formatCount } from '../../shared/format/number';
import { formatDate, formatTime } from '../../shared/format/date';
import { Button } from '../../shared/ui/Button';
import { Chart } from '../../shared/ui/chart/Chart';
import {
  ChartBlock,
  Legend,
  MiniTitle,
  PlotSkeleton,
} from '../../shared/ui/chart/ChartBlock';
import { ChartTable } from '../../shared/ui/chart/ChartTable';
import { KpiTable } from '../../shared/ui/chart/KpiTable';
import { SegmentFilter } from '../../shared/ui/inputs/SegmentFilter';
import { ListHeader } from '../../shared/ui/page/PageHeader';
import { PageMessage } from '../../shared/ui/PageMessage';
import { StatStrip, type StatItem } from '../../shared/ui/stats/StatStrip';
import { useNow } from '../../shared/useNow';
import { reportKeys } from '../reports/reportQueries';
import { usePageTitle } from '../shell/usePageTitle';
import { overviewKeys } from './overviewQueries';
import styles from './OverviewPage.module.css';

// Plot heights of frame BeIhM: the two small charts of Người dùng, the stack of Phút học.
const LINE_H = 112;
const COLUMN_H = 48;
const STACK_H = 150;
const USERS_H = 308; // the whole plot area of the block, the table's height
const MINUTES_H = 221;

// "YYYY-MM-DD" of a moment in Vietnam time.
const vnToday = (at: Date) => {
  const [d, m, y] = formatDate(at).split('/');
  return `${y}-${m}-${d}`;
};

// S-ADM-OVR-01 · Tổng quan (REQ-ADMIN-02). Not realtime: computed on open and on "Làm mới".
export function OverviewPage() {
  usePageTitle('Tổng quan');
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  const range = rangeOf(params.get('range'));
  const now = new Date(useNow() + serverClockOffset());

  const query = useQuery({
    queryKey: overviewKeys.range(range),
    queryFn: () => adminOverview.overview(range),
    placeholderData: keepPreviousData,
  });
  // W3 `refreshing`: the last numbers stay until new ones come, a failed range change included.
  const [last, setLast] = useState<AdminOverview>();
  if (query.data && !query.isPlaceholderData && query.data !== last)
    setLast(query.data);
  const shown = query.data ?? last;

  const refresh = () => {
    void query.refetch();
    // "Làm mới" recomputes every number, the sidebar badge included (W3 › Tương tác).
    void queryClient.invalidateQueries({
      queryKey: [...reportKeys.all, 'counts'],
    });
  };

  const picker = (
    <SegmentFilter
      label="Khoảng thời gian"
      options={RANGE_OPTIONS}
      value={range}
      size={40}
      onChange={(value) =>
        // Back does not walk through every range tried (W3 Q16).
        setParams(
          (p) => {
            const next = new URLSearchParams(p);
            next.set('range', value);
            return next;
          },
          { replace: true },
        )
      }
    />
  );

  if (!shown && query.isError)
    return (
      <div className={styles.page}>
        <ListHeader title="Tổng quan" />
        <div className={styles.error}>
          <PageMessage
            icon={OctagonX}
            tone="danger"
            title="Không tải được số liệu tổng quan."
            action="Thử lại"
            onAction={() => void query.refetch()}
          />
        </div>
      </div>
    );

  const refreshing = !!shown && query.isFetching;
  const failed = !!shown && query.isError && !refreshing;

  return (
    <div className={styles.page}>
      <ListHeader
        title="Tổng quan"
        lead={picker}
        actions={
          shown && (
            <span className={styles.status}>
              {refreshing ? (
                <span className={styles.updated}>Đang làm mới…</span>
              ) : failed ? (
                <span className={styles.failed} role="alert">
                  <OctagonX size={16} aria-hidden />
                  Không làm mới được. Số liệu lúc{' '}
                  {formatTime(shown.computed_at)}.
                </span>
              ) : (
                <span className={styles.updated}>
                  {updatedText(shown, now)}
                </span>
              )}
              <Button
                variant="secondary"
                size="S"
                loading={refreshing}
                onClick={() => !refreshing && refresh()}
              >
                <RotateCw size={18} aria-hidden />
                Làm mới
              </Button>
            </span>
          )
        }
      />
      <StatStrip items={cards(shown, range)} />
      <div className={styles.body}>
        <div className={styles.charts}>
          {shown ? (
            <Charts o={shown} />
          ) : (
            <LoadingCharts
              range={rangeText(
                windowOf(range, vnToday(now)).from,
                windowOf(range, vnToday(now)).to,
              )}
            />
          )}
        </div>
        <div className={styles.kpi}>
          <KpiTable
            scope={
              shown
                ? `Tính trên ${formatCount(shown.kpi.cohort.size)} người dùng tạo từ ${dmy(shown.kpi.cohort.from)} đến ${dmy(shown.kpi.cohort.to)}.`
                : null
            }
            items={shown ? shown.kpi.items.map(kpiView) : null}
          />
        </div>
      </div>
    </div>
  );
}

const dmy = (day: string) =>
  `${day.slice(8, 10)}/${day.slice(5, 7)}/${day.slice(0, 4)}`;

// C-51: the new-users and needs-admin cells open their lists (W3 Q8); the others do not.
function cards(
  o: AdminOverview | undefined,
  range: AdminOverviewRange,
): StatItem[] {
  const over = `trong ${RANGE_DAYS[o?.range ?? range]} ngày`;
  return [
    {
      label: 'Người dùng mới',
      value: o ? o.cards.new_users_today : null,
      unit: 'hôm nay',
      sub: o && `${formatCount(o.cards.new_users)} ${over}`,
      to: '/users',
      action: 'Mở danh sách người dùng',
    },
    {
      label: 'Người hoạt động',
      value: o ? o.cards.active_users : null,
      sub: over,
    },
    {
      label: 'Phút học',
      value: o ? hoursOf(o.cards.focused_minutes) : null,
      unit: 'giờ',
      sub: o && `${formatCount(o.cards.focused_minutes)} phút ${over}`,
    },
    {
      label: 'Cần admin xử lý',
      value: o ? o.cards.needs_admin : null,
      sub: o && `${formatCount(o.cards.open_all)} đang chờ tất cả`,
      to: '/reports',
      action: 'Mở hàng đợi',
    },
  ];
}

function Charts({ o }: { o: AdminOverview }) {
  // Each block switches on its own and forgets on reload (C-52 › Luật).
  const [usersTable, setUsersTable] = useState(false);
  const [minutesTable, setMinutesTable] = useState(false);
  const range = rangeText(o.from, o.to);
  const per = perBucket(o);
  const newest = [...o.points].reverse();
  const people = (name: string, value: number) => ({
    name,
    value,
    unit: 'người',
  });
  const minutes = (p: AdminOverviewPoint) => [
    {
      name: 'Học nhóm',
      value: p.room_minutes,
      unit: 'phút',
      swatch: 'solid' as const,
    },
    {
      name: 'Học một mình',
      value: p.solo_minutes,
      unit: 'phút',
      swatch: 'hollow' as const,
    },
  ];
  const xLabels = labelledColumns(o);

  return (
    <>
      <ChartBlock
        title="Người dùng"
        range={range}
        table={usersTable}
        onToggle={() => setUsersTable(!usersTable)}
      >
        {usersTable ? (
          <ChartTable
            caption={`Người dùng ${per}, ${range}`}
            columns={[bucketColumn(o), 'Người hoạt động', 'Người dùng mới']}
            rows={newest.map((p) => [
              rowDate(p, o),
              p.active_users,
              p.new_users,
            ])}
            height={USERS_H}
          />
        ) : (
          <div className={styles.users}>
            <div>
              <MiniTitle>Người hoạt động {per}</MiniTitle>
              <Chart
                kind="line"
                series={[o.points.map((p) => p.active_users)]}
                ticks={axisTicks(
                  Math.max(...o.points.map((p) => p.active_users)),
                )}
                height={LINE_H}
                endLabel
                label={chartSummary(
                  o,
                  'Người hoạt động',
                  (p) => p.active_users,
                )}
                tooltip={(i) => ({
                  title: pointTitle(o.points[i]!, o),
                  rows: [people('Người hoạt động', o.points[i]!.active_users)],
                })}
              />
            </div>
            <div>
              <MiniTitle>Người dùng mới {per}</MiniTitle>
              <Chart
                kind="column"
                series={[o.points.map((p) => p.new_users)]}
                ticks={axisTicks(
                  Math.max(...o.points.map((p) => p.new_users)),
                  2,
                )}
                height={COLUMN_H}
                xLabels={xLabels}
                endLabel
                label={chartSummary(o, 'Người dùng mới', (p) => p.new_users)}
                tooltip={(i) => ({
                  title: pointTitle(o.points[i]!, o),
                  rows: [people('Người dùng mới', o.points[i]!.new_users)],
                })}
              />
            </div>
          </div>
        )}
      </ChartBlock>
      <ChartBlock
        title="Phút học"
        range={range}
        table={minutesTable}
        onToggle={() => setMinutesTable(!minutesTable)}
      >
        {minutesTable ? (
          <ChartTable
            caption={`Phút học ${per}, ${range}`}
            columns={[bucketColumn(o), 'Học nhóm', 'Học một mình', 'Tổng']}
            rows={newest.map((p) => [
              rowDate(p, o),
              p.room_minutes,
              p.solo_minutes,
              p.room_minutes + p.solo_minutes,
            ])}
            height={MINUTES_H}
          />
        ) : (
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
              ticks={axisTicks(
                Math.ceil(
                  Math.max(
                    ...o.points.map((p) => p.room_minutes + p.solo_minutes),
                  ) / 60,
                ),
              )}
              perTick={60}
              height={STACK_H}
              xLabels={xLabels}
              label={chartSummary(
                o,
                'Phút học',
                (p) => p.room_minutes + p.solo_minutes,
              )}
              tooltip={(i) => ({
                title: pointTitle(o.points[i]!, o),
                rows: minutes(o.points[i]!),
              })}
            />
          </div>
        )}
      </ChartBlock>
    </>
  );
}

// W3 `loading`: titles and ranges stay; plots are still blocks; no "Xem dạng bảng" (#34 C17).
function LoadingCharts({ range }: { range: string }) {
  return (
    <>
      <ChartBlock title="Người dùng" range={range}>
        <PlotSkeleton height={USERS_H} />
      </ChartBlock>
      <ChartBlock title="Phút học" range={range}>
        <PlotSkeleton height={MINUTES_H} />
      </ChartBlock>
    </>
  );
}

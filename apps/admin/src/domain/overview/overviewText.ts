import {
  addDays,
  type AdminKpi,
  type AdminKpiKey,
  type AdminOverview,
  type AdminOverviewPoint,
  type AdminOverviewRange,
} from '@nezfocus/shared';
import { formatCount } from '../../shared/format/number';
import { formatDate, formatTime } from '../../shared/format/date';
import type { KpiRow } from '../../shared/ui/chart/KpiTable';

export const RANGE_DAYS: Record<AdminOverviewRange, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
};

export const RANGE_OPTIONS = (
  Object.keys(RANGE_DAYS) as AdminOverviewRange[]
).map((value) => ({ value, label: `${RANGE_DAYS[value]} ngày` }));

// W3 Q16: `?range=` from the URL; anything else is the default, 30 days.
export const rangeOf = (raw: string | null): AdminOverviewRange =>
  raw === '7d' || raw === '90d' ? raw : '30d';

// The days the page asks about, before the first answer (W3 `loading` keeps the block ranges).
export const windowOf = (range: AdminOverviewRange, today: string) => ({
  from: addDays(today, 1 - RANGE_DAYS[range]),
  to: today,
});

// Mantissas of a "round" step (C-52: 0 · 50 · 100 · 150; 0 · 75 · 150 · 225).
const MANTISSAS = [1, 2, 2.5, 4, 5, 7.5, 8];

const stepAtLeast = (min: number) => {
  for (let scale = 1; ; scale *= 10)
    for (const m of MANTISSAS) {
      const step = m * scale;
      if (step >= min && Number.isInteger(step)) return step;
    }
};

// #34 C17: 3–4 ticks from 0, the top one ≥ the largest value; the lowest top wins, then more
// ticks. A short plot (the 48-high new-users columns) takes 3 ticks so the labels do not touch.
export function axisTicks(max: number, intervals: 2 | 3 = 3): number[] {
  let best: { step: number; n: number } | null = null;
  for (let n = intervals; n >= 2; n--) {
    const step = stepAtLeast(Math.max(max, 1) / n);
    if (!best || step * n < best.step * best.n) best = { step, n };
  }
  return Array.from({ length: best!.n + 1 }, (_, i) => i * best!.step);
}

// "Phút học" in hours on the cards and the axis (W3 Q3).
export const hoursOf = (minutes: number) => Math.floor(minutes / 60);

const dm = (day: string) => `${day.slice(8, 10)}/${day.slice(5, 7)}`;
const dmy = (day: string) => `${dm(day)}/${day.slice(0, 4)}`;

// "20/09 – 19/10/2026"; across a new year both years.
export const rangeText = (from: string, to: string) =>
  from.slice(0, 4) === to.slice(0, 4)
    ? `${dm(from)} – ${dmy(to)}`
    : `${dmy(from)} – ${dmy(to)}`;

const WEEKDAYS = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
];
const weekday = (day: string) => new Date(`${day}T00:00:00Z`).getUTCDay();

type Shown = Pick<AdminOverview, 'bucket' | 'today' | 'computed_at'>;

const until = (p: AdminOverviewPoint, o: Shown) =>
  p.to === o.today ? ` (tới ${formatTime(o.computed_at)})` : '';

// ChartTooltip's first line: "Chủ Nhật 18/10/2026"; a week by its days (C-52).
export const pointTitle = (p: AdminOverviewPoint, o: Shown) =>
  (o.bucket === 'week'
    ? rangeText(p.from, p.to)
    : `${WEEKDAYS[weekday(p.from)]} ${dmy(p.from)}`) + until(p, o);

// ChartTable's Ngày column: "19/10/2026 (tới 22:10)".
export const rowDate = (p: AdminOverviewPoint, o: Shown) =>
  (o.bucket === 'week' ? rangeText(p.from, p.to) : dmy(p.from)) + until(p, o);

// The labelled columns of the day axis, as [index, "dd/MM"] (C-52 › Trục ngày theo khoảng).
export function labelledColumns(
  o: Pick<AdminOverview, 'bucket' | 'points'>,
): [number, string][] {
  const out: [number, string][] = [];
  o.points.forEach((p, i) => {
    if (o.bucket === 'week') {
      if (i % 3 === 0) out.push([i, dm(p.to)]);
    } else if (o.points.length <= 7 || weekday(p.from) === 0) {
      out.push([i, dm(p.from)]);
    }
  });
  return out;
}

const vnDay = (at: Date) => formatDate(at); // dd/MM/yyyy in Vietnam time

// "Cập nhật lúc 22:10"; a page left open into the next day dates it (edge case W3).
export function updatedText(
  o: Pick<AdminOverview, 'computed_at'>,
  now: Date,
): string {
  const at = formatTime(o.computed_at);
  const day = vnDay(new Date(o.computed_at));
  return day === vnDay(now)
    ? `Cập nhật lúc ${at}`
    : `Cập nhật ${day} lúc ${at}`;
}

export const perBucket = (o: Pick<AdminOverview, 'bucket'>) =>
  o.bucket === 'week' ? 'mỗi tuần' : 'mỗi ngày';

// First column of the chart tables (W3 › Bảng theo tuần): a row is a week at 90 days.
export const bucketColumn = (o: Pick<AdminOverview, 'bucket'>) =>
  o.bucket === 'week' ? 'Tuần' : 'Ngày';

// The `role="img"` label of a chart (C-52 › Accessibility).
export function chartSummary(
  o: Pick<AdminOverview, 'bucket' | 'points' | 'from' | 'to'>,
  name: string,
  value: (p: AdminOverviewPoint) => number,
): string {
  const values = o.points.map(value);
  const last = o.bucket === 'week' ? 'tuần này' : 'hôm nay';
  return (
    `${name} ${perBucket(o)} từ ${dm(o.from)} tới ${dmy(o.to)}: ` +
    `thấp nhất ${formatCount(Math.min(...values))}, cao nhất ${formatCount(Math.max(...values))}, ` +
    `${last} ${formatCount(values.at(-1) ?? 0)}`
  );
}

// The rows of the KPI table (W3 › KPI, Q5): Vietnamese names, what the denominator counts.
const KPI_TEXT: Record<AdminKpiKey, { name: string; of: string }> = {
  account_completion: {
    name: 'Hoàn tất tài khoản trong 24 giờ',
    of: 'tài khoản',
  },
  activation: { name: 'Học ≥ 15 phút trong 24 giờ đầu', of: 'người' },
  weekly_minutes: {
    name: 'Phút học mỗi tuần / người hoạt động',
    of: 'người hoạt động',
  },
  d7_retention: { name: 'Quay lại ngày thứ 7', of: 'người' },
  streak3: { name: 'Chuỗi từ 3 ngày', of: 'người' },
  group_ratio: { name: 'Phút học nhóm / tổng phút học', of: 'phút' },
  task_completion: { name: 'Việc xong trước hạn', of: 'việc' },
};

const decimal = (n: number, digits: number) =>
  n.toLocaleString('vi-VN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

// Whole numbers, unless rounding would make an unmet value look met: then one decimal (C-52).
function rounded(value: number, target: number | null) {
  const whole = Math.round(value);
  return target !== null && value < target && whole >= target
    ? decimal(value, 1)
    : decimal(whole, 0);
}

export function kpiView(k: AdminKpi): KpiRow {
  const { name, of } = KPI_TEXT[k.key];
  const minutes = k.key === 'weekly_minutes';
  const scale = minutes ? 1 : 100;
  const target =
    k.target === null
      ? 'Theo dõi'
      : `≥ ${formatCount(k.target * scale)}${minutes ? ' phút' : '%'}`;
  if (k.insufficient || k.value === null)
    return {
      name,
      value: null,
      unit: null,
      denominator: null,
      target,
      met: null,
    };
  const shown = rounded(
    k.value * scale,
    k.target === null ? null : k.target * scale,
  );
  return {
    name,
    value: minutes ? shown : `${shown}%`,
    unit: minutes ? 'phút' : null,
    denominator: minutes
      ? `${formatCount(k.denominator)} ${of}`
      : `${formatCount(k.numerator)} / ${formatCount(k.denominator)} ${of}`,
    target,
    met: k.target === null ? null : k.value >= k.target,
  };
}

import { addDays, type AdminOverviewRange } from '@nezfocus/shared';

export type Column = { from: string; to: string };

const DAYS: Record<AdminOverviewRange, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
};

// REQ-ADMIN-02: a range counts today in; 7 and 30 days are one column a day, 90 days are 13
// weeks counted back from today, the oldest cut to 6 days (AC5).
export function overviewWindow(range: AdminOverviewRange, today: string) {
  const days = DAYS[range];
  const from = addDays(today, -(days - 1));
  const columns: Column[] = [];
  if (range === '90d')
    for (let end = today; end >= from; end = addDays(end, -7)) {
      const start = addDays(end, -6);
      columns.unshift({ from: start < from ? from : start, to: end });
    }
  else
    for (let d = from; d <= today; d = addDays(d, 1))
      columns.push({ from: d, to: d });
  return {
    from,
    to: today,
    bucket: range === '90d' ? ('week' as const) : ('day' as const),
    columns,
  };
}

// Which column a day falls in, or -1 outside the range.
export const columnOf = (columns: Column[], day: string) =>
  columns.findIndex((c) => c.from <= day && day <= c.to);

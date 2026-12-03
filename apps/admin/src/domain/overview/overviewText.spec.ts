import type { AdminKpi } from '@nezfocus/shared';
import {
  axisTicks,
  chartSummary,
  kpiView,
  labelledColumns,
  pointTitle,
  rangeText,
  rowDate,
  updatedText,
  windowOf,
} from './overviewText';
import { WORLD_A, worldOverview } from './overviewFixture';

const kpi = (over: Partial<AdminKpi>): AdminKpi => ({
  key: 'streak3',
  numerator: 3,
  denominator: 16,
  value: 3 / 16,
  target: 0.2,
  insufficient: false,
  ...over,
});

describe('axisTicks (C-52: 3–4 round ticks, the top one ≥ the largest value)', () => {
  it.each([
    [138, [0, 50, 100, 150]], // người hoạt động 30 ngày
    [75, [0, 25, 50, 75]], // giờ học 30 ngày, top equal to the largest day
    [214, [0, 75, 150, 225]], // người hoạt động 90 ngày
    [3, [0, 1, 2, 3]],
    [0, [0, 1, 2]],
  ])('%d → %j', (max, ticks) => {
    expect(axisTicks(max)).toEqual(ticks);
  });

  it('never steps below 1 (counts and hours are whole), never fewer than 3 ticks', () => {
    expect(axisTicks(1)).toEqual([0, 1, 2]);
    expect(axisTicks(13)).toEqual([0, 5, 10, 15]);
  });

  it('a short plot takes 3 ticks: new users 0 · 2 · 4 (30 days), 0 · 8 · 16 (90 days)', () => {
    expect(axisTicks(3, 2)).toEqual([0, 2, 4]);
    expect(axisTicks(13, 2)).toEqual([0, 8, 16]);
  });
});

describe('kpiView (C-52 KpiTable)', () => {
  it('a ratio rounds to a whole percent, with its denominator and Đạt / Chưa đạt', () => {
    expect(
      kpiView(
        kpi({
          key: 'account_completion',
          numerator: 16,
          denominator: 18,
          value: 16 / 18,
          target: 0.7,
        }),
      ),
    ).toEqual({
      name: 'Hoàn tất tài khoản trong 24 giờ',
      value: '89%',
      unit: null,
      denominator: '16 / 18 tài khoản',
      target: '≥ 70%',
      met: true,
    });
    expect(kpiView(kpi({})).met).toBe(false);
    expect(kpiView(kpi({})).value).toBe('19%');
  });

  it('19,6% against ≥ 20% keeps one decimal, so it does not read as met (edge case W3)', () => {
    const v = kpiView(
      kpi({ numerator: 669, denominator: 3412, value: 669 / 3412 }),
    );
    expect(v.value).toBe('19,6%');
    expect(v.denominator).toBe('669 / 3.412 người');
    expect(v.met).toBe(false);
  });

  it('exactly the target is met', () => {
    expect(kpiView(kpi({ numerator: 1, denominator: 5, value: 0.2 })).met).toBe(
      true,
    );
  });

  it('weekly minutes read in minutes; the second line counts the active people (#34 C17)', () => {
    expect(
      kpiView(
        kpi({
          key: 'weekly_minutes',
          numerator: 2272,
          denominator: 16,
          value: 142,
          target: 120,
        }),
      ),
    ).toMatchObject({
      value: '142',
      unit: 'phút',
      denominator: '16 người hoạt động',
      target: '≥ 120 phút',
      met: true,
    });
  });

  it('a followed KPI has "Theo dõi" and no verdict', () => {
    expect(
      kpiView(
        kpi({
          key: 'group_ratio',
          numerator: 1390,
          denominator: 2272,
          value: 1390 / 2272,
          target: null,
        }),
      ),
    ).toMatchObject({
      value: '61%',
      denominator: '1.390 / 2.272 phút',
      target: 'Theo dõi',
      met: null,
    });
  });

  it('a zero denominator is "Chưa đủ dữ liệu": no value, no verdict, the target stays', () => {
    expect(
      kpiView(
        kpi({
          key: 'd7_retention',
          numerator: 0,
          denominator: 0,
          value: null,
          target: 0.25,
          insufficient: true,
        }),
      ),
    ).toMatchObject({
      value: null,
      denominator: null,
      target: '≥ 25%',
      met: null,
    });
  });
});

describe('dates of the page (W3 › Quy ước)', () => {
  it('a range within one year writes the year once; across years both', () => {
    expect(rangeText('2026-09-20', '2026-10-19')).toBe('20/09 – 19/10/2026');
    expect(rangeText('2026-12-20', '2027-01-18')).toBe(
      '20/12/2026 – 18/01/2027',
    );
  });

  it('the window before the first answer counts back from today, today included', () => {
    expect(windowOf('30d', '2026-10-19')).toEqual({
      from: '2026-09-20',
      to: '2026-10-19',
    });
    expect(windowOf('90d', '2026-10-19').from).toBe('2026-07-22');
  });

  it('tooltip and table name the day, today "(tới HH:mm)", a week by its range', () => {
    const o = worldOverview('30d');
    const day = o.points.at(-2)!;
    expect(pointTitle(day, o)).toBe('Chủ Nhật 18/10/2026');
    expect(pointTitle(o.points.at(-1)!, o)).toBe(
      'Thứ Hai 19/10/2026 (tới 22:10)',
    );
    expect(rowDate(o.points.at(-1)!, o)).toBe('19/10/2026 (tới 22:10)');
    expect(rowDate(day, o)).toBe('18/10/2026');
    const w = worldOverview('90d');
    expect(rowDate(w.points.at(-1)!, w)).toBe('13/10 – 19/10/2026 (tới 22:10)');
    expect(pointTitle(w.points[0]!, w)).toBe('22/07 – 27/07/2026');
  });

  it('axis labels: every Sunday (30 days), every day (7), weeks 1, 4, 7, 10, 13 by their last day (90)', () => {
    const labels = (range: '7d' | '30d' | '90d') =>
      labelledColumns(worldOverview(range)).map(([, text]) => text);
    expect(labels('30d')).toEqual([
      '20/09',
      '27/09',
      '04/10',
      '11/10',
      '18/10',
    ]);
    expect(labels('7d')).toEqual([
      '13/10',
      '14/10',
      '15/10',
      '16/10',
      '17/10',
      '18/10',
      '19/10',
    ]);
    expect(labels('90d')).toEqual([
      '27/07',
      '17/08',
      '07/09',
      '28/09',
      '19/10',
    ]);
  });

  it('"Cập nhật lúc 22:10"; the page left open past midnight adds the date', () => {
    const o = WORLD_A;
    expect(updatedText(o, new Date('2026-10-19T16:59:00Z'))).toBe(
      'Cập nhật lúc 22:10',
    );
    expect(updatedText(o, new Date('2026-10-19T17:01:00Z'))).toBe(
      'Cập nhật 19/10/2026 lúc 22:10',
    );
  });

  it('the chart reads aloud its low, high and last value', () => {
    expect(
      chartSummary(
        worldOverview('30d'),
        'Người hoạt động',
        (p) => p.active_users,
      ),
    ).toBe(
      'Người hoạt động mỗi ngày từ 20/09 tới 19/10/2026: thấp nhất 79, cao nhất 138, hôm nay 129',
    );
    expect(
      chartSummary(worldOverview('90d'), 'Người dùng mới', (p) => p.new_users),
    ).toBe(
      'Người dùng mới mỗi tuần từ 22/07 tới 19/10/2026: thấp nhất 0, cao nhất 13, tuần này 13',
    );
  });
});

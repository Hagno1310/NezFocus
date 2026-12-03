import { columnOf, overviewWindow } from './overview-window.js';

describe('overviewWindow (REQ-ADMIN-02)', () => {
  it('7 and 30 days count today in, one column a day', () => {
    const week = overviewWindow('7d', '2026-10-19');
    expect(week).toMatchObject({
      from: '2026-10-13',
      to: '2026-10-19',
      bucket: 'day',
    });
    expect(week.columns).toHaveLength(7);
    const month = overviewWindow('30d', '2026-10-19');
    expect(month.from).toBe('2026-09-20');
    expect(month.columns.at(-1)).toEqual({
      from: '2026-10-19',
      to: '2026-10-19',
    });
  });

  it('AC5: 90 days on 19/10/2026 are 13 weeks, 13/10–19/10 last, 22/07–27/07 first', () => {
    const w = overviewWindow('90d', '2026-10-19');
    expect(w.bucket).toBe('week');
    expect(w.columns).toHaveLength(13);
    expect(w.columns.at(-1)).toEqual({ from: '2026-10-13', to: '2026-10-19' });
    expect(w.columns[0]).toEqual({ from: '2026-07-22', to: '2026-07-27' });
    expect(columnOf(w.columns, '2026-07-27')).toBe(0);
    expect(columnOf(w.columns, '2026-07-28')).toBe(1);
    expect(columnOf(w.columns, '2026-07-21')).toBe(-1);
  });
});

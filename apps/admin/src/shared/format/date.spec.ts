import {
  formatCount,
  formatDate,
  formatDateTimeCell,
  formatDateTimeText,
} from './date';

describe('dates and counts (SRS 4.11)', () => {
  const at = '2026-10-18T13:07:00.000Z'; // 20:07 in Hà Nội

  it('writes "lúc" in sentences and a bare time in table cells, in Vietnam time', () => {
    expect(formatDateTimeText(at)).toBe('18/10/2026 lúc 20:07');
    expect(formatDateTimeCell(at)).toBe('18/10/2026 20:07');
    expect(formatDate(at)).toBe('18/10/2026');
  });

  it('crosses midnight and the new year in Vietnam time, not UTC', () => {
    expect(formatDateTimeCell(new Date('2026-12-31T17:05:00Z'))).toBe(
      '01/01/2027 00:05',
    );
  });

  it('groups thousands with a dot', () => {
    expect(formatCount(1284)).toBe('1.284');
    expect(formatCount(7)).toBe('7');
  });
});

import { describe, expect, it } from 'vitest';
import { cutTitle, reminderPeople } from './reminderLine';

// Spec 02 S-HOME-01 `system-messages`: "Còn 2 giờ tới hạn: {việc} · bạn, Bình · Xem việc".
describe('reminderPeople', () => {
  it('the viewer goes first, the rest keep their order', () => {
    expect(reminderPeople(['2', '1'], '1')).toEqual({
      ids: ['1', '2'],
      more: 0,
    });
  });

  it('three names at most, then "và N người khác"', () => {
    expect(reminderPeople(['2', '3', '1', '4', '5', '6', '7'], '1')).toEqual({
      ids: ['1', '2', '3'],
      more: 4,
    });
  });

  it('a viewer not on the task is not added', () => {
    expect(reminderPeople(['2', '3'], '9')).toEqual({
      ids: ['2', '3'],
      more: 0,
    });
  });
});

describe('cutTitle', () => {
  it('short titles stay whole', () => {
    expect(cutTitle('Đọc tài liệu chương 5')).toBe('Đọc tài liệu chương 5');
  });

  it('cuts at a word boundary, 60 characters at most, then "…"', () => {
    const title =
      'Ôn tập toàn bộ chương 4 tích phân bội và chương 5 tích phân đường loại một';
    const cut = cutTitle(title);
    expect(cut).toBe(
      'Ôn tập toàn bộ chương 4 tích phân bội và chương 5 tích phân…',
    );
    expect(cut.length - 1).toBeLessThanOrEqual(60);
  });

  it('one long word is cut where it reaches 60', () => {
    expect(cutTitle('a'.repeat(80))).toBe(`${'a'.repeat(60)}…`);
  });
});

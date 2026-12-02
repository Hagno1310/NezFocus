import { describe, expect, it } from 'vitest';
import { matchesTaskSearch, normalizeTaskSearch } from './task-search.js';

describe('task search (REQ-STUDY-06 v1.9, SRS 8.2 tasks.title_search)', () => {
  it('drops accents and case', () => {
    expect(normalizeTaskSearch('Tổng hợp ĐỀ CƯƠNG')).toBe('tong hop de cuong');
  });

  it('reads "đ" as "d", both cases', () => {
    expect(normalizeTaskSearch('Đọc đề')).toBe('doc de');
  });

  it('matches "de cuong" against "Tổng hợp đề cương" (STUDY-08 AC5)', () => {
    expect(matchesTaskSearch('Tổng hợp đề cương', 'de cuong')).toBe(true);
  });

  it('matches whatever the query is typed with', () => {
    expect(matchesTaskSearch('Đọc tài liệu chương 5', 'CHƯƠNG')).toBe(true);
    expect(matchesTaskSearch('Đọc tài liệu chương 5', 'đoc')).toBe(true);
  });

  it('matches a part of a word, from one character', () => {
    expect(matchesTaskSearch('Ôn chương 4 — tích phân bội', 'c')).toBe(true);
    expect(matchesTaskSearch('Ôn chương 4', 'chuong 5')).toBe(false);
  });

  it('treats runs of spaces as one, ignores spaces around', () => {
    expect(normalizeTaskSearch('  Nộp   báo cáo ')).toBe('nop bao cao');
    expect(matchesTaskSearch('Nộp báo cáo', '  nop  bao ')).toBe(true);
  });

  it('treats a composed and a decomposed accent the same', () => {
    expect(normalizeTaskSearch('chú')).toBe(normalizeTaskSearch('chú'));
  });
});

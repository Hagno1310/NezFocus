import { pageItems } from './pageItems';

describe('pageItems (C-44 › Dãy số)', () => {
  it('lists every page when there are 7 or fewer', () => {
    expect(pageItems(1, 1)).toEqual([1]);
    expect(pageItems(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('page 1 of 26: 1 2 3 4 5 … 26', () => {
    expect(pageItems(1, 26)).toEqual([1, 2, 3, 4, 5, '…', 26]);
    expect(pageItems(4, 26)).toEqual([1, 2, 3, 4, 5, '…', 26]);
  });

  it('a middle page: 1 … 7 8 9 … 26', () => {
    expect(pageItems(8, 26)).toEqual([1, '…', 7, 8, 9, '…', 26]);
  });

  it('the last page: 1 … 22 23 24 25 26', () => {
    expect(pageItems(26, 26)).toEqual([1, '…', 22, 23, 24, 25, 26]);
    expect(pageItems(23, 26)).toEqual([1, '…', 22, 23, 24, 25, 26]);
  });

  it('never more than 7 items', () => {
    for (let page = 1; page <= 40; page++)
      expect(pageItems(page, 40).length).toBeLessThanOrEqual(7);
  });
});

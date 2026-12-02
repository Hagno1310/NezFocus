// C-44 › Dãy số: page 1 and the last page always show; at most 7 items with the "…";
// one page each side of the current one.
export function pageItems(page: number, last: number): (number | '…')[] {
  const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (last <= 7) return range(1, last);
  if (page <= 4) return [...range(1, 5), '…', last];
  if (page >= last - 3) return [1, '…', ...range(last - 4, last)];
  return [1, '…', page - 1, page, page + 1, '…', last];
}

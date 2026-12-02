// REQ-STUDY-06 v1.9 (CR-20 #8): one rule for tasks.title_search on the backend and the
// offline search on the app — no accents, no case, "đ" = "d".
export function normalizeTaskSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export const matchesTaskSearch = (title: string, query: string) =>
  normalizeTaskSearch(title).includes(normalizeTaskSearch(query));

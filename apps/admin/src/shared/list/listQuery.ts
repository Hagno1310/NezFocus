import {
  ADMIN_DEFAULT_PAGE_SIZE,
  ADMIN_PAGE_SIZES,
  type SortDir,
} from '@nezfocus/shared';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';

// A filter is one value (segment, single select) or several (multi select; [] = no filter).
export type FilterValue = string | string[];

export type ListDefaults = {
  sort?: string;
  dir?: SortDir;
  filters?: Record<string, FilterValue>;
};

export type ListState = {
  q: string;
  page: number;
  sort?: string;
  dir?: SortDir;
  filters: Record<string, FilterValue>;
};

// REQ-ADMIN-01 "Danh sách (mọi trang)" / C-45 › Cách tìm: search, filters, page, sort and dir
// live in the URL, so Back returns to the same view and a link can be sent to another admin.
export function readList(
  params: URLSearchParams,
  defaults: ListDefaults,
): ListState {
  const filters: Record<string, FilterValue> = {};
  for (const [name, fallback] of Object.entries(defaults.filters ?? {})) {
    const raw = params.get(name);
    filters[name] =
      raw == null
        ? fallback
        : Array.isArray(fallback)
          ? raw.split(',').filter(Boolean)
          : raw;
  }
  const page = Number(params.get('page'));
  const dir = params.get('dir');
  return {
    q: params.get('q') ?? '',
    page: Number.isInteger(page) && page >= 1 ? page : 1,
    sort: params.get('sort') ?? defaults.sort,
    dir: dir === 'asc' || dir === 'desc' ? dir : defaults.dir,
    filters,
  };
}

const same = (a: FilterValue | undefined, b: FilterValue | undefined) =>
  JSON.stringify(a) === JSON.stringify(b);

export function writeList(
  state: ListState,
  defaults: ListDefaults,
): URLSearchParams {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  for (const [name, value] of Object.entries(state.filters)) {
    if (same(value, defaults.filters?.[name])) continue;
    params.set(name, Array.isArray(value) ? value.join(',') : value);
  }
  if (state.sort !== defaults.sort || state.dir !== defaults.dir) {
    if (state.sort) params.set('sort', state.sort);
    if (state.dir) params.set('dir', state.dir);
  }
  if (state.page > 1) params.set('page', String(state.page));
  return params;
}

// REQ-ADMIN-01: a first click sorts descending, clicking again flips; one column at a time.
export function nextSort(
  current: { sort?: string; dir?: SortDir },
  column: string,
): { sort: string; dir: SortDir } {
  if (current.sort !== column) return { sort: column, dir: 'desc' };
  return { sort: column, dir: current.dir === 'desc' ? 'asc' : 'desc' };
}

const SEARCH_DELAY_MS = 300; // C-45: search 300 ms after the last key
const pageSizeKey = (table: string) => `nezfocus-admin-page-size:${table}`;

function readPageSize(table: string): number {
  try {
    const saved = Number(localStorage.getItem(pageSizeKey(table)));
    return (ADMIN_PAGE_SIZES as readonly number[]).includes(saved)
      ? saved
      : ADMIN_DEFAULT_PAGE_SIZE;
  } catch {
    return ADMIN_DEFAULT_PAGE_SIZE;
  }
}

// One list page's view state. `table` keys the remembered page size (C-44: per table, in this
// browser). Changing search, a filter, the sort or the page size goes back to page 1. `keep`: URL
// params the list does not own and leaves as they are (W1 `tab`).
export function useListQuery(
  table: string,
  defaults: ListDefaults,
  { keep = [] }: { keep?: string[] } = {},
) {
  const [params, setParams] = useSearchParams();
  // The page's defaults are fixed for its lifetime; a new object each render changes nothing.
  const [fixed] = useState(defaults);
  const state = useMemo(() => readList(params, fixed), [params, fixed]);
  const [pageSize, setPageSizeState] = useState(() => readPageSize(table));
  const [search, setSearchText] = useState(state.q);
  const [shownQ, setShownQ] = useState(state.q);

  const [kept] = useState(keep);
  const go = useCallback(
    (next: ListState, replace = false) =>
      setParams(
        (current) => {
          const written = writeList(next, fixed);
          for (const name of kept) {
            const value = current.get(name);
            if (value != null) written.set(name, value);
          }
          return written;
        },
        { replace },
      ),
    [setParams, fixed, kept],
  );

  // Back / a link changed q: the box shows it.
  if (shownQ !== state.q) {
    setShownQ(state.q);
    setSearchText(state.q);
  }

  // A new search is one history step (Back returns to the list before it); refining or
  // clearing it replaces that step instead of adding one per pause in typing.
  useEffect(() => {
    if (search === state.q) return;
    const timer = setTimeout(
      () =>
        go(
          { ...state, q: search.trim() ? search : '', page: 1 },
          state.q !== '',
        ),
      SEARCH_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [search, state, go]);

  return {
    ...state,
    pageSize,
    search,
    setSearch: setSearchText,
    setFilter: (name: string, value: FilterValue) =>
      go({ ...state, filters: { ...state.filters, [name]: value }, page: 1 }),
    // Several filters in one history step (W3 Thời gian: from + to, range dropped).
    setFilters: (patch: Record<string, FilterValue>) =>
      go({ ...state, filters: { ...state.filters, ...patch }, page: 1 }),
    clearFilters: () =>
      go({ ...state, filters: { ...fixed.filters }, page: 1 }),
    setSort: (column: string) =>
      go({ ...state, ...nextSort(state, column), page: 1 }),
    setPage: (page: number) => go({ ...state, page }),
    setPageSize: (size: number) => {
      setPageSizeState(size);
      try {
        localStorage.setItem(pageSizeKey(table), String(size));
      } catch {
        // Private mode without storage: the size lasts for this page only.
      }
      go({ ...state, page: 1 });
    },
    // C-45 ClearFilters shows only when a filter differs from the page's default.
    filtered: Object.entries(state.filters).some(
      ([name, value]) => !same(value, fixed.filters?.[name]),
    ),
  };
}

import { act, renderHook } from '@testing-library/react';
import { useEffect } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import {
  nextSort,
  readList,
  useListQuery,
  writeList,
  type ListDefaults,
} from './listQuery';

const USERS: ListDefaults = {
  sort: 'created_at',
  dir: 'desc',
  filters: { status: 'all', reason: [] },
};

describe('readList / writeList', () => {
  it('reads the defaults from an empty URL', () => {
    expect(readList(new URLSearchParams(), USERS)).toEqual({
      q: '',
      page: 1,
      sort: 'created_at',
      dir: 'desc',
      filters: { status: 'all', reason: [] },
    });
  });

  it('round-trips search, filters, page and sort, leaving defaults out', () => {
    const state = {
      q: 'khanh',
      page: 3,
      sort: 'members',
      dir: 'asc' as const,
      filters: { status: 'suspended', reason: ['spam', 'fraud'] },
    };
    const written = writeList(state, USERS);
    expect(written.toString()).toBe(
      'q=khanh&status=suspended&reason=spam%2Cfraud&sort=members&dir=asc&page=3',
    );
    expect(readList(written, USERS)).toEqual(state);
    expect(
      writeList(readList(new URLSearchParams(), USERS), USERS).toString(),
    ).toBe('');
  });

  it('ignores a broken page number', () => {
    expect(readList(new URLSearchParams('page=abc'), USERS).page).toBe(1);
    expect(readList(new URLSearchParams('page=0'), USERS).page).toBe(1);
  });
});

describe('nextSort (REQ-ADMIN-01: first click descending, again flips, one column)', () => {
  it('sorts a new column descending', () => {
    expect(nextSort({ sort: 'created_at', dir: 'desc' }, 'members')).toEqual({
      sort: 'members',
      dir: 'desc',
    });
  });

  it('flips the same column', () => {
    expect(nextSort({ sort: 'members', dir: 'desc' }, 'members')).toEqual({
      sort: 'members',
      dir: 'asc',
    });
    expect(nextSort({ sort: 'members', dir: 'asc' }, 'members').dir).toBe(
      'desc',
    );
  });
});

function renderList(path = '/users', keep?: string[]) {
  const result = {} as { current: ReturnType<typeof useListQuery> };
  function Probe() {
    const list = useListQuery('users', USERS, { keep });
    useEffect(() => {
      result.current = list;
    });
    return null;
  }
  const router = createMemoryRouter([{ path: '/users', element: <Probe /> }], {
    initialEntries: [path],
  });
  renderHook(() => null, {
    wrapper: () => <RouterProvider router={router} />,
  });
  return { router, list: () => result.current };
}

describe('useListQuery (C-45 › Cách tìm, C-44 › Số mục mỗi trang)', () => {
  beforeEach(() => localStorage.clear());

  it('a filter change goes back to page 1 and is a history step', () => {
    const { router, list } = renderList('/users?page=4');
    act(() => list().setFilter('status', 'suspended'));
    expect(router.state.location.search).toBe('?status=suspended');
    expect(list().page).toBe(1);

    act(() => void router.navigate(-1));
    expect(list().page).toBe(4);
    expect(list().filters.status).toBe('all');
  });

  it('a sort change goes back to page 1', () => {
    const { router, list } = renderList('/users?page=2');
    act(() => list().setSort('members'));
    expect(router.state.location.search).toBe('?sort=members&dir=desc');
  });

  it('searches 300 ms after the last key; a new search is one history step, refining replaces it', () => {
    vi.useFakeTimers();
    const { router, list } = renderList('/users?page=2');
    act(() => list().setSearch('kha'));
    act(() => vi.advanceTimersByTime(200));
    act(() => list().setSearch('khanh'));
    act(() => vi.advanceTimersByTime(299));
    expect(router.state.location.search).toBe('?page=2');
    expect(list().search).toBe('khanh');
    act(() => vi.advanceTimersByTime(1));
    expect(router.state.location.search).toBe('?q=khanh');
    expect(router.state.historyAction).toBe('PUSH');

    act(() => list().setSearch('khanh.le'));
    act(() => vi.advanceTimersByTime(300));
    expect(router.state.location.search).toBe('?q=khanh.le');
    expect(router.state.historyAction).toBe('REPLACE');

    act(() => void router.navigate(-1));
    expect(router.state.location.search).toBe('?page=2');
    vi.useRealTimers();
  });

  it('remembers the page size per table, back to page 1', () => {
    const { router, list } = renderList('/users?page=3');
    expect(list().pageSize).toBe(50);
    act(() => list().setPageSize(100));
    expect(list().pageSize).toBe(100);
    expect(list().page).toBe(1);
    expect(router.state.location.search).toBe('');

    const again = renderList('/users');
    expect(again.list().pageSize).toBe(100);
  });

  it('clears the filters but keeps the search', () => {
    const { router, list } = renderList(
      '/users?q=kh&status=suspended&reason=spam',
    );
    act(() => list().clearFilters());
    expect(router.state.location.search).toBe('?q=kh');
  });

  it('keeps the params it is told to keep (W1: the tab)', () => {
    const { router, list } = renderList('/users?tab=handled&page=2', ['tab']);
    act(() => list().setFilter('status', 'suspended'));
    expect(router.state.location.search).toBe('?status=suspended&tab=handled');
    act(() => list().clearFilters());
    expect(router.state.location.search).toBe('?tab=handled');
  });
});

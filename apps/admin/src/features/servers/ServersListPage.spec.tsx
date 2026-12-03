import {
  ErrorCode,
  type AdminServerListResponse,
  type AdminServerRow,
} from '@nezfocus/shared';
import { QueryClientProvider } from '@tanstack/react-query';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { createQueryClient } from '../../app/queryClient';
import { ApiError } from '../../data/api/client';
import { adminServers } from '../../data/repositories';
import { ServersListPage } from './ServersListPage';

vi.mock('../../data/repositories', () => ({
  adminServers: { list: vi.fn() },
}));

const repo = vi.mocked(adminServers);

const row = (over: Partial<AdminServerRow> = {}): AdminServerRow => ({
  id: '51',
  name: 'Ôn thi Giải tích 2',
  icon_url: null,
  owner: { id: '11', username: 'an.nguyen' },
  created_at: '2026-10-01T01:30:00Z',
  member_count: 24,
  open_reports: 3,
  ...over,
});

const page = (items: AdminServerRow[], total = items.length) =>
  ({ items, total, page: 1, page_size: 50 }) satisfies AdminServerListResponse;

const SERVERS = [
  row({
    id: '60',
    name: 'Ôn thi Toán rời rạc',
    owner: { id: '12', username: 'quang.pham' },
    created_at: '2026-10-19T03:00:00Z',
    member_count: 3,
    open_reports: 0,
  }),
  row(),
  row({ id: '59', name: 'Bỏ hoang', owner: { id: '13', username: null } }),
];

function ServerStub() {
  const location = useLocation();
  return (
    <pre data-testid="server">
      {JSON.stringify({ path: location.pathname, state: location.state })}
    </pre>
  );
}

function open(path = '/servers') {
  const router = createMemoryRouter(
    [
      { path: '/servers', element: <ServersListPage /> },
      { path: '/servers/:id', element: <ServerStub /> },
    ],
    { initialEntries: [path] },
  );
  const client = createQueryClient();
  client.setDefaultOptions({ queries: { retry: false } });
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
}

const lastList = () => repo.list.mock.calls.at(-1)![0];

beforeEach(() => {
  repo.list.mockResolvedValue(page(SERVERS, 186));
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('S-ADM-SRV-01 · Danh sách server (REQ-ADMIN-05)', () => {
  it('rows as the frame writes them; newest first; no filters', async () => {
    open();
    await screen.findByText('Ôn thi Toán rời rạc');
    expect(lastList()).toEqual({
      sort: 'created_at',
      dir: 'desc',
      page: 1,
      page_size: 50,
    });
    const gt2 = screen.getByText('Ôn thi Giải tích 2').closest('tr')!;
    expect(within(gt2).getByText('an.nguyen')).toBeTruthy();
    expect(within(gt2).getByText('01/10/2026')).toBeTruthy();
    expect(within(gt2).getByText('24')).toBeTruthy();
    expect(within(gt2).getByText('3')).toBeTruthy();
    expect(
      within(screen.getByText('Bỏ hoang').closest('tr')!).getByText(
        'tài khoản đã bị xóa',
      ),
    ).toBeTruthy();
    expect(screen.queryByRole('radiogroup')).toBeNull();
    expect(screen.getByText(/186/)).toBeTruthy();
  });

  it('search goes to the API as q; the three columns sort', async () => {
    const router = open();
    await screen.findByText('Ôn thi Toán rời rạc');
    expect(screen.getByPlaceholderText('Tìm tên server')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Tìm server'), {
      target: { value: 'on thi' },
    });
    await waitFor(() => expect(lastList()).toMatchObject({ q: 'on thi' }));
    fireEvent.click(screen.getByRole('button', { name: /Thành viên/ }));
    await waitFor(() =>
      expect(lastList()).toMatchObject({ sort: 'member_count', dir: 'desc' }),
    );
    expect(router.state.location.search).toContain('sort=member_count');
  });

  it('search-empty offers "Xóa tìm kiếm"; a refused sort (40001) falls back quietly', async () => {
    repo.list.mockImplementation((p) =>
      p.sort === 'name'
        ? Promise.reject(
            new ApiError(400, {
              code: ErrorCode.ValidationError,
              message: 'x',
            } as never),
          )
        : p.q
          ? Promise.resolve(page([], 0))
          : Promise.resolve(page(SERVERS, 186)),
    );
    const router = open('/servers?q=ch%E1%BB%A3%20t%C3%A0i%20li%E1%BB%87u');
    await screen.findByText('Không có server nào khớp “chợ tài liệu”');
    fireEvent.click(screen.getByRole('button', { name: 'Xóa tìm kiếm' }));
    await waitFor(() => expect(router.state.location.search).toBe(''));
    cleanup();

    const again = open('/servers?sort=name');
    await screen.findByText('Ôn thi Toán rời rạc');
    expect(again.state.location.search).toBe('');
  });

  it('a search the API refuses (over 100 characters) goes back to the whole list, not a stuck skeleton', async () => {
    repo.list.mockImplementation((p) =>
      p.q
        ? Promise.reject(
            new ApiError(400, {
              code: ErrorCode.ValidationError,
              message: 'x',
            } as never),
          )
        : Promise.resolve(page(SERVERS, 186)),
    );
    const router = open(`/servers?q=${'a'.repeat(101)}`);
    await screen.findByText('Ôn thi Toán rời rạc');
    expect(router.state.location.search).toBe('');
  });

  it('a row opens the server page with the way back', async () => {
    open('/servers?q=on');
    await screen.findByText('Ôn thi Giải tích 2');
    fireEvent.click(screen.getByRole('link', { name: /Ôn thi Giải tích 2/ }));
    const s = await screen.findByTestId('server');
    expect(JSON.parse(s.textContent!)).toEqual({
      path: '/servers/51',
      state: { from: '/servers?q=on' },
    });
  });
});

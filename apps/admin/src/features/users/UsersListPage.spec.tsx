import {
  ErrorCode,
  type AdminUserListResponse,
  type AdminUserRow,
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
import { adminUsers } from '../../data/repositories';
import { UsersListPage } from './UsersListPage';

vi.mock('../../data/repositories', () => ({
  adminUsers: { list: vi.fn() },
}));

const repo = vi.mocked(adminUsers);

const row = (over: Partial<AdminUserRow> = {}): AdminUserRow => ({
  id: '31',
  username: 'vu.dang',
  email: 'vu.dang@gmail.com',
  avatar: null,
  account_status: 'active',
  suspension: null,
  deletion_at: null,
  created_at: '2026-09-11T15:47:00Z',
  last_active_on: '2026-10-19',
  open_reports: 2,
  ...over,
});

const page = (items: AdminUserRow[], total = items.length) =>
  ({ items, total, page: 1, page_size: 50 }) satisfies AdminUserListResponse;

const USERS = [
  row(),
  row({
    id: '21',
    username: 'khanh.le',
    email: 'khanh.le@gmail.com',
    suspension: { until: '2026-10-26T14:46:00Z', reason: 'cheating' },
    open_reports: 1,
  }),
  row({
    id: '25',
    username: 'tailieu.giare99',
    suspension: { until: null, reason: 'spam' },
    open_reports: 0,
  }),
  row({
    id: '27',
    username: 'hoa.dang',
    account_status: 'pending_deletion',
    deletion_at: '2026-11-01T02:00:00Z',
    last_active_on: null,
    open_reports: 0,
  }),
];

function UserStub() {
  const location = useLocation();
  return (
    <pre data-testid="user">
      {JSON.stringify({ path: location.pathname, state: location.state })}
    </pre>
  );
}

function open(path = '/users') {
  const router = createMemoryRouter(
    [
      { path: '/users', element: <UsersListPage /> },
      { path: '/users/:id', element: <UserStub /> },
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
  repo.list.mockResolvedValue(page(USERS, 4));
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('S-ADM-USR-01 · Danh sách người dùng (REQ-ADMIN-04)', () => {
  it('rows read as the frame writes them; newest account first by default', async () => {
    open();
    await screen.findByText('vu.dang');
    expect(lastList()).toEqual({
      status: 'all',
      sort: 'created_at',
      dir: 'desc',
      page: 1,
      page_size: 50,
    });
    const khanh = screen.getByText('khanh.le').closest('tr')!;
    expect(within(khanh).getByText('Bị khóa tới 26/10/2026')).toBeTruthy();
    expect(
      within(screen.getByText('tailieu.giare99').closest('tr')!).getByText(
        'Bị khóa vĩnh viễn',
      ),
    ).toBeTruthy();
    const hoa = screen.getByText('hoa.dang').closest('tr')!;
    expect(within(hoa).getByText('Chờ xóa tới 01/11/2026')).toBeTruthy();
    expect(within(hoa).getAllByLabelText('không có').length).toBeGreaterThan(0);
    const vu = screen.getByText('vu.dang').closest('tr')!;
    expect(within(vu).getByText('Hoạt động')).toBeTruthy();
    expect(within(vu).getByText('19/10/2026')).toBeTruthy();
  });

  it('AC2: the search goes to the API as q (username or email), back to page 1', async () => {
    const router = open('/users?page=2');
    await screen.findByText('vu.dang');
    expect(screen.getByPlaceholderText('Tìm username hoặc email')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Tìm người dùng'), {
      target: { value: 'gmail' },
    });
    await waitFor(() =>
      expect(lastList()).toMatchObject({ q: 'gmail', page: 1 }),
    );
    expect(router.state.location.search).toBe('?q=gmail');
  });

  it('status filter and sorting live in the URL', async () => {
    const router = open();
    await screen.findByText('vu.dang');
    fireEvent.click(screen.getByRole('radio', { name: 'Bị khóa' }));
    await waitFor(() =>
      expect(lastList()).toMatchObject({ status: 'suspended' }),
    );
    fireEvent.click(screen.getByRole('button', { name: /Báo cáo chờ/ }));
    await waitFor(() =>
      expect(lastList()).toMatchObject({ sort: 'open_reports' }),
    );
    expect(router.state.location.search).toContain('status=suspended');
    expect(router.state.location.search).toContain('sort=open_reports');
  });

  it('B3: a sort the API refuses (40001) goes back to the default order quietly', async () => {
    repo.list.mockImplementation((p) =>
      p.sort === 'name'
        ? Promise.reject(
            new ApiError(400, {
              code: ErrorCode.ValidationError,
              message: 'x',
            } as never),
          )
        : Promise.resolve(page(USERS, 4)),
    );
    const router = open('/users?sort=name&dir=asc');
    await screen.findByText('vu.dang');
    expect(router.state.location.search).toBe('');
    expect(screen.queryByText(/Không tải được/)).toBeNull();
  });

  it('empty results: search alone offers "Xóa tìm kiếm", with a status "Xóa bộ lọc"', async () => {
    repo.list.mockResolvedValue(page([], 0));
    const router = open('/users?q=th%E1%BA%A3o');
    await screen.findByText('Không có người dùng nào khớp “thảo”');
    fireEvent.click(screen.getByRole('button', { name: 'Xóa tìm kiếm' }));
    await waitFor(() => expect(router.state.location.search).toBe(''));
    cleanup();

    const again = open('/users?status=pending_deletion');
    await screen.findByText('Không có người dùng nào trong Chờ xóa');
    fireEvent.click(screen.getByRole('button', { name: 'Xóa bộ lọc' }));
    await waitFor(() => expect(again.state.location.search).toBe(''));
  });

  it('a row opens the user page with the way back to this list', async () => {
    open('/users?status=suspended');
    await screen.findByText('khanh.le');
    fireEvent.click(screen.getByRole('link', { name: /khanh\.le/ }));
    const user = await screen.findByTestId('user');
    expect(JSON.parse(user.textContent!)).toEqual({
      path: '/users/21',
      state: { from: '/users?status=suspended' },
    });
  });
});

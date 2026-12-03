import {
  ErrorCode,
  type AdminLiveUser,
  type AdminUserDetail,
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
import { createMemoryRouter, RouterProvider } from 'react-router';
import { createQueryClient } from '../../app/queryClient';
import { ApiError } from '../../data/api/client';
import { adminUsers } from '../../data/repositories';
import { historyItem, vuDang } from '../../domain/users/userFixture';
import { UserPage } from './UserPage';

vi.mock('../../data/repositories', () => ({
  adminUsers: {
    detail: vi.fn(),
    suspend: vi.fn(),
    unsuspend: vi.fn(),
    resetProfile: vi.fn(),
  },
}));
vi.mock('../session/session', () => ({
  useSession: () => ({
    admin: { id: '1', email: 'hieu@example.com', display_name: 'Hiếu' },
    signOut: vi.fn(),
  }),
}));

const repo = vi.mocked(adminUsers);
const NOW = new Date('2026-10-19T14:55:00Z');

const apiError = (status: number, code: number) =>
  new ApiError(status, { code, message: 'x' } as never);

// khanh.le, W2 `locked`: 7 days from 19/10 21:46 for "Gian lận học tập".
const khanh = (over: Partial<AdminLiveUser> = {}) =>
  vuDang({
    id: '21',
    username: 'khanh.le',
    suspension: { until: '2026-10-26T14:46:00Z', reason: 'cheating' },
    ...over,
  });

function open(path = '/users/31', state?: unknown) {
  const router = createMemoryRouter(
    [
      { path: '/users', element: <p>Danh sách người dùng</p> },
      { path: '/users/:id', element: <UserPage /> },
      { path: '/reports', element: <p>Hàng đợi</p> },
      { path: '/reports/:caseNo', element: <p>Một việc</p> },
    ],
    { initialEntries: [{ pathname: path, state }] },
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

const panel = () => screen.getByRole('region', { name: 'Quyết định' });
const choose = (name: string | RegExp) =>
  fireEvent.click(within(panel()).getByRole('radio', { name }));
const pickReason = (label: string) => {
  fireEvent.click(screen.getByRole('button', { name: /^Lý do .* sẽ thấy/ }));
  fireEvent.click(screen.getByRole('option', { name: label }));
};
const done = (user: AdminUserDetail, log = '800') => ({ user, log_id: log });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
  sessionStorage.clear();
  repo.detail.mockResolvedValue(vuDang());
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.useRealTimers();
});

describe('S-ADM-USR-02 · Chi tiết người dùng (REQ-ADMIN-04)', () => {
  it('AC3: header, strip and blocks in the order the frame draws, nothing about messages', async () => {
    open('/users/31', { from: '/users?status=active' });
    const title = await screen.findByRole('heading', { level: 1 });
    expect(title.textContent).toBe('vu.dang');
    expect(document.activeElement).toBe(title);
    expect(
      screen.getByRole('link', { name: /Người dùng/ }).getAttribute('href'),
    ).toBe('/users?status=active');
    expect(screen.getByText('Hoạt động')).toBeTruthy();
    expect(screen.getByText('vu.dang@gmail.com')).toBeTruthy();
    expect(screen.getByText('11/09/2026')).toBeTruthy();
    expect(screen.getByText('lúc 22:47')).toBeTruthy();
    expect(screen.queryByText('Lý do khóa')).toBeNull();

    const headings = screen
      .getAllByRole('heading', { level: 2 })
      .map((h) => h.textContent);
    expect(headings).toEqual([
      'Báo cáo đang chờ (2)',
      'Lịch sử xử lý (2)',
      'Hồ sơ',
      'Server (2)',
    ]);
    expect(screen.getByText('#60')).toBeTruthy();
    expect(
      screen
        .getByRole('link', { name: 'Xem 4 việc đã xử lý về vu.dang ›' })
        .getAttribute('href'),
    ).toBe('/reports?tab=handled&subject=31');
    expect(
      screen.getByText('Bản hiện tại, sửa lần cuối 12/10/2026 lúc 23:10.'),
    ).toBeTruthy();
    expect(screen.getByText('Kèo thơm mỗi ngày, inbox nhận link')).toBeTruthy();
    expect(screen.getByText('Soi kèo bóng đá')).toBeTruthy();
    expect(screen.getByText('Owner')).toBeTruthy();
    expect(screen.queryByText(/Tin nhắn riêng với|Bạn bè/)).toBeNull();
    expect(
      within(panel()).getByRole('button', { name: 'Chọn một hành động' }),
    ).toBeTruthy();
  });

  it('long lists show 5, then "Xem thêm" opens the rest in place', async () => {
    repo.detail.mockResolvedValue(
      vuDang({
        history: Array.from({ length: 7 }, (_, i) =>
          historyItem({ id: String(700 + i), case_no: 40 + i }),
        ),
      }),
    );
    open();
    await screen.findByText('Lịch sử xử lý (7)');
    expect(screen.getAllByText('Xóa tin')).toHaveLength(5);
    fireEvent.click(screen.getByRole('button', { name: 'Xem thêm 2 lần' }));
    expect(screen.getAllByText('Xóa tin')).toHaveLength(7);
    expect(screen.queryByRole('button', { name: /Xem thêm/ })).toBeNull();
  });

  it('history-empty: no count, the empty lines, no handled link', async () => {
    repo.detail.mockResolvedValue(
      vuDang({
        open_reports: [],
        handled_reports: 0,
        history: [],
        servers: [],
        bio: null,
        profile_updated_at: null,
      }),
    );
    open();
    await screen.findByText('Lịch sử xử lý');
    expect(screen.getByText('Chưa từng bị admin xử lý.')).toBeTruthy();
    expect(screen.getByText('Không có việc nào đang chờ.')).toBeTruthy();
    expect(screen.getByText('Chưa ở server nào.')).toBeTruthy();
    expect(screen.getByText('Chưa viết giới thiệu')).toBeTruthy();
    expect(
      screen.getByText('Bản hiện tại, chưa sửa từ khi tạo tài khoản.'),
    ).toBeTruthy();
    expect(screen.queryByRole('link', { name: /việc đã xử lý/ })).toBeNull();
  });

  it('suspend: 7 days preset, no reason preset, the open-cases line, missing reason sends nothing', async () => {
    open();
    await screen.findByText('Báo cáo đang chờ (2)');
    choose('Khóa tài khoản');
    expect(
      screen.getByRole('radio', { name: '7 ngày', checked: true }),
    ).toBeTruthy();
    expect(
      screen.getByText(
        'Khóa từ đây không đóng 2 việc đang chờ về vu.dang (#60, #68).',
      ),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: '30 ngày' }));
    fireEvent.click(
      screen.getByRole('button', { name: 'Khóa vu.dang 30 ngày' }),
    );
    expect(screen.getByText('Chọn lý do vu.dang sẽ thấy')).toBeTruthy();
    expect(repo.suspend).not.toHaveBeenCalled();
  });

  it('AC3 receipt: the lock sends what the admin saw; the page updates, cases stay open', async () => {
    const locked = vuDang({
      suspension: { until: '2026-11-18T14:58:00Z', reason: 'scam' },
      history: [
        historyItem({
          id: '800',
          action: 'USER_SUSPEND',
          at: '2026-10-19T14:58:00Z',
          case_no: null,
          duration: '30d',
          message_deleted: false,
          reason: 'scam',
          note: 'Tái phạm sau #56',
        }),
        ...vuDang().history,
      ],
    });
    repo.suspend.mockResolvedValue(done(locked));
    open();
    await screen.findByText('Báo cáo đang chờ (2)');
    choose('Khóa tài khoản');
    fireEvent.click(screen.getByRole('radio', { name: '30 ngày' }));
    pickReason('Lừa đảo');
    fireEvent.change(screen.getByLabelText(/Ghi chú nội bộ/), {
      target: { value: 'Tái phạm sau #56' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Khóa vu.dang 30 ngày' }),
    );

    await waitFor(() =>
      expect(
        screen.getAllByText('Hiếu đã khóa vu.dang 30 ngày').length,
      ).toBeGreaterThan(0),
    );
    expect(repo.suspend).toHaveBeenCalledWith('31', {
      seen: {
        account_status: 'active',
        suspended: false,
        suspended_until: null,
      },
      duration: '30d',
      reason: 'scam',
      message: null,
      note: 'Tái phạm sau #56',
    });
    expect(screen.getByText('Bị khóa tới 18/11/2026')).toBeTruthy();
    expect(screen.getByText('Lý do khóa')).toBeTruthy();
    expect(screen.getByText('Báo cáo đang chờ (2)')).toBeTruthy();
    expect(screen.getByText('Lịch sử xử lý (3)')).toBeTruthy();
    expect(
      screen
        .getByRole('link', { name: /Xem trong Nhật ký/ })
        .getAttribute('href'),
    ).toBe('/audit-logs?entry=800');

    fireEvent.click(screen.getByRole('button', { name: 'Hành động khác' }));
    expect(
      within(panel()).getByRole('radio', { name: 'Mở khóa', checked: false }),
    ).toBeTruthy();
  });

  it('permanent-confirm: the dialog names the servers whose Owner role moves', async () => {
    repo.suspend.mockResolvedValue(done(vuDang()));
    open();
    await screen.findByText('Báo cáo đang chờ (2)');
    choose('Khóa tài khoản');
    fireEvent.click(screen.getByRole('radio', { name: 'Vĩnh viễn' }));
    pickReason('Lừa đảo');
    fireEvent.click(
      screen.getByRole('button', { name: 'Khóa vĩnh viễn vu.dang' }),
    );
    const dialog = screen.getByRole('alertdialog');
    expect(within(dialog).getByText('Khóa vĩnh viễn vu.dang?')).toBeTruthy();
    expect(
      within(dialog).getByText(
        'vu.dang là Owner của Soi kèo bóng đá. Quyền Owner tự chuyển cho thành viên có vai trò cao nhất, và không trả lại khi mở khóa.',
      ),
    ).toBeTruthy();
    expect(repo.suspend).not.toHaveBeenCalled();
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Khóa vĩnh viễn' }),
    );
    await waitFor(() => expect(repo.suspend).toHaveBeenCalledTimes(1));
    expect(repo.suspend.mock.calls[0]![1].duration).toBe('permanent');
  });

  it('AC1 unlock: "Mở khóa" first, primary, only the note; the Owner line when servers moved', async () => {
    repo.detail.mockResolvedValue(
      khanh({
        suspension: { until: null, reason: 'spam' },
        owner_passed_on: true,
      }),
    );
    repo.unsuspend.mockResolvedValue(done(khanh({ suspension: null })));
    open('/users/21');
    await screen.findByText('Bị khóa vĩnh viễn');
    const radios = within(panel()).getAllByRole('radio');
    expect(
      radios[0]!.getAttribute('aria-label') ?? radios[0]!.textContent,
    ).toMatch(/Mở khóa/);
    choose('Mở khóa');
    expect(
      screen.getByText('khanh.le đăng nhập được ngay sau khi mở khóa.'),
    ).toBeTruthy();
    expect(
      screen.getByText(
        'Quyền Owner đã chuyển khi khóa vĩnh viễn không được trả lại.',
      ),
    ).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: /^Lý do khanh.le/ }),
    ).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Mở khóa khanh.le' }));
    await waitFor(() =>
      expect(repo.unsuspend).toHaveBeenCalledWith('21', {
        seen: {
          account_status: 'active',
          suspended: true,
          suspended_until: null,
        },
        note: null,
      }),
    );
  });

  it('AC5: someone locked them meanwhile → 40910, nothing done, the page reads again, choices kept', async () => {
    repo.suspend.mockRejectedValue(
      apiError(409, ErrorCode.AdminSubjectChanged),
    );
    open();
    await screen.findByText('Báo cáo đang chờ (2)');
    repo.detail.mockResolvedValue(
      vuDang({
        suspension: { until: '2026-10-20T14:50:00Z', reason: 'spam' },
        history: [
          historyItem({
            id: '801',
            action: 'USER_SUSPEND',
            admin: { id: '2', name: 'Trâm' },
            duration: '1d',
            case_no: null,
          }),
        ],
      }),
    );
    choose('Khóa tài khoản');
    pickReason('Lừa đảo');
    fireEvent.click(
      screen.getByRole('button', { name: 'Khóa vu.dang 7 ngày' }),
    );
    await screen.findByText(
      'Trâm vừa khóa vu.dang tới 20/10/2026 lúc 21:50. Khóa tiếp sẽ thay thời hạn đó.',
    );
    expect(screen.getByText('Bị khóa tới 20/10/2026')).toBeTruthy();
    expect(
      within(panel()).getByRole('radio', {
        name: 'Khóa tài khoản',
        checked: true,
      }),
    ).toBeTruthy();
    expect(screen.queryByText(/đã khóa vu.dang/)).toBeNull();
  });

  it('AC4 pending-deletion: the clock line always, Đặt lại hồ sơ greyed out', async () => {
    repo.detail.mockResolvedValue(
      vuDang({
        username: 'hoa.dang',
        account_status: 'pending_deletion',
        deletion_at: '2026-11-01T02:00:00Z',
      }),
    );
    open();
    await screen.findByText('Chờ xóa tới 01/11/2026');
    expect(
      screen.getByText(
        'Tài khoản đang chờ xóa tới 01/11/2026 lúc 09:00. Khóa thì hoa.dang không đăng nhập để hủy yêu cầu được nữa; tài khoản tự xóa đúng hạn.',
      ),
    ).toBeTruthy();
    expect(
      (
        within(panel()).getByRole('radio', {
          name: /Đặt lại hồ sơ/,
        }) as HTMLInputElement
      ).disabled,
    ).toBe(true);
    expect(screen.getByText('Hồ sơ bị xóa cùng tài khoản.')).toBeTruthy();
  });

  it('discard: typed text asks before a link in the page leaves; "Ở lại" keeps it', async () => {
    const router = open('/users/31', { from: '/users' });
    await screen.findByText('Báo cáo đang chờ (2)');
    choose('Khóa tài khoản');
    fireEvent.change(screen.getByLabelText(/Ghi chú nội bộ/), {
      target: { value: 'Xem lại #60' },
    });
    fireEvent.click(screen.getByRole('link', { name: /Người dùng/ }));
    const dialog = screen.getByRole('alertdialog');
    expect(within(dialog).getByText('Bỏ lời nhắn đang viết?')).toBeTruthy();
    expect(
      within(dialog).getByText(
        'Lời nhắn và ghi chú bạn đã gõ cho vu.dang sẽ mất.',
      ),
    ).toBeTruthy();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Ở lại' }));
    expect(router.state.location.pathname).toBe('/users/31');
    expect(screen.getByDisplayValue('Xem lại #60')).toBeTruthy();

    fireEvent.click(screen.getByRole('link', { name: /Xem 4 việc đã xử lý/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ và rời trang' }));
    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/reports'),
    );
    expect(router.state.location.search).toBe('?tab=handled&subject=31');
  });

  it('deleted-account: only the actions are kept', async () => {
    repo.detail.mockResolvedValue({
      deleted: true,
      id: '19',
      deleted_at: '2026-10-15T02:00:00Z',
      deletion_requested_at: '2026-10-01T02:00:00Z',
      history: [
        historyItem({
          action: 'USER_SUSPEND',
          admin: { id: '2', name: 'Trâm' },
          case_no: null,
          duration: '7d',
          reason: 'spam',
        }),
      ],
    });
    open('/users/19');
    const title = await screen.findByRole('heading', { level: 1 });
    expect(title.textContent).toBe('Tài khoản đã bị xóa');
    expect(screen.getByText('Đã xóa ngày 15/10/2026')).toBeTruthy();
    expect(screen.getByText('Yêu cầu xóa ngày 01/10/2026')).toBeTruthy();
    expect(screen.getByText('Lịch sử xử lý (1)')).toBeTruthy();
    expect(screen.getByText('Từ trang người dùng')).toBeTruthy();
    expect(
      screen.getByText(
        'Tài khoản này đã bị xóa hẳn. Hồ sơ và email không còn; chỉ giữ các lần admin xử lý.',
      ),
    ).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Quyết định' })).toBeNull();
  });

  it('not-found and load-error', async () => {
    repo.detail.mockRejectedValueOnce(apiError(404, ErrorCode.NotFound));
    const router = open('/users/999');
    await screen.findByText('Không có người dùng này');
    fireEvent.click(
      screen.getByRole('button', { name: 'Về danh sách người dùng' }),
    );
    await waitFor(() => expect(router.state.location.pathname).toBe('/users'));
    cleanup();

    repo.detail.mockRejectedValue(new Error('offline'));
    open('/users/31');
    await screen.findByText('Không tải được người dùng này.', undefined, {
      timeout: 5000,
    }); // the page retries twice first
    repo.detail.mockResolvedValue(vuDang());
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    await screen.findByText('Báo cáo đang chờ (2)');
  });
});

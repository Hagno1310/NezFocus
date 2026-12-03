import { ErrorCode, type AdminServerDetail } from '@nezfocus/shared';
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
import { adminServers } from '../../data/repositories';
import { onThiGT2 } from '../../domain/servers/serverFixture';
import { historyItem } from '../../domain/users/userFixture';
import { ServerPage } from './ServerPage';

vi.mock('../../data/repositories', () => ({
  adminServers: { detail: vi.fn(), remove: vi.fn() },
}));
vi.mock('../session/session', () => ({
  useSession: () => ({
    admin: { id: '1', email: 'hieu@example.com', display_name: 'Hiếu' },
    signOut: vi.fn(),
  }),
}));

const repo = vi.mocked(adminServers);
const NOW = new Date('2026-10-19T15:00:00Z');

const apiError = (status: number, code: number, extra = {}) =>
  new ApiError(status, { code, message: 'x', ...extra } as never);

// Soi kèo bóng đá, W2 `no-reports`: vu.dang is locked until 18/11.
const soiKeo = (over: Partial<AdminServerDetail> = {}) =>
  onThiGT2({
    id: '52',
    name: 'Soi kèo bóng đá',
    study: false,
    owner: {
      id: '31',
      username: 'vu.dang',
      suspension: { until: '2026-11-18T14:58:00Z', reason: 'scam' },
    },
    member_count: 12,
    channel_count: 3,
    open_reports: [],
    open_total: 0,
    ...over,
  });

const removal = historyItem({
  id: '900',
  action: 'SERVER_REMOVE',
  at: '2026-10-19T15:03:00Z',
  case_no: null,
  message_deleted: false,
  reason: 'spam',
  message: 'Server chia sẻ kèo cá độ.',
  server_name: 'Soi kèo bóng đá',
});

function open(path = '/servers/51', state?: unknown) {
  const router = createMemoryRouter(
    [
      { path: '/servers', element: <p>Danh sách server</p> },
      { path: '/servers/:id', element: <ServerPage /> },
      { path: '/users/:id', element: <p>Một người dùng</p> },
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
const chooseRemove = () =>
  fireEvent.click(within(panel()).getByRole('radio', { name: /^Gỡ server/ }));
const pickReason = (label: string) => {
  fireEvent.click(screen.getByRole('button', { name: /^Lý do .* sẽ thấy/ }));
  fireEvent.click(screen.getByRole('option', { name: label }));
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
  sessionStorage.clear();
  repo.detail.mockResolvedValue(onThiGT2());
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.useRealTimers();
});

describe('S-ADM-SRV-02 · Chi tiết server (REQ-ADMIN-05)', () => {
  it('default: header, strip and the blocks; no members, channels or description', async () => {
    open('/servers/51', { from: '/servers?q=on+thi' });
    const title = await screen.findByRole('heading', { level: 1 });
    expect(title.textContent).toBe('Ôn thi Giải tích 2');
    expect(document.activeElement).toBe(title);
    expect(
      screen.getByRole('link', { name: /Server/ }).getAttribute('href'),
    ).toBe('/servers?q=on+thi');
    expect(screen.getByText('Hoạt động')).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'an.nguyen' }).getAttribute('href'),
    ).toBe('/users/11');
    expect(screen.getByText('Study Server')).toBeTruthy();
    expect(screen.getByText('24')).toBeTruthy();
    expect(screen.getByText('7')).toBeTruthy();
    expect(screen.getByText('lúc 08:30')).toBeTruthy();
    expect(
      screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent),
    ).toEqual(['Báo cáo đang chờ (3)', 'Báo cáo đã xử lý']);
    expect(
      screen.getByText('Về server này và về tin trong server.'),
    ).toBeTruthy();
    expect(screen.getAllByText('#thong-bao', { exact: false })).toHaveLength(2);
    expect(screen.getByText('Chưa có việc nào đã xử lý.')).toBeTruthy();
    expect(screen.queryByText(/Mô tả|Danh sách thành viên/)).toBeNull();
  });

  it("no-reports: the Owner's lock under their name, both blocks empty", async () => {
    repo.detail.mockResolvedValue(soiKeo());
    open('/servers/52');
    await screen.findByText('Bị khóa tới 18/11/2026');
    expect(screen.getByText('Loại').nextSibling?.textContent).toBe('Server');
    expect(screen.getByText('Không có việc nào đang chờ.')).toBeTruthy();
    expect(screen.getByText('Chưa có việc nào đã xử lý.')).toBeTruthy();
  });

  it('AC2: the dialog only opens with a reason, and confirms only on the exact name', async () => {
    open();
    await screen.findByText('Báo cáo đang chờ (3)');
    chooseRemove();
    expect(
      screen.getByText(
        '3 việc đang chờ sẽ đóng với kết quả “Server đã bị gỡ”.',
      ),
    ).toBeTruthy();
    fireEvent.click(
      screen.getByRole('button', { name: 'Gỡ server Ôn thi Giải tích 2' }),
    );
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(screen.getByText('Chọn lý do an.nguyen sẽ thấy')).toBeTruthy();

    pickReason('Lừa đảo');
    fireEvent.click(
      screen.getByRole('button', { name: 'Gỡ server Ôn thi Giải tích 2' }),
    );
    const dialog = screen.getByRole('alertdialog');
    expect(
      within(dialog).getByText('Gỡ server Ôn thi Giải tích 2?'),
    ).toBeTruthy();
    expect(
      within(dialog).getByText(
        '24 thành viên mất server này ngay. Phòng học và cuộc gọi đang diễn ra trong server kết thúc. Không khôi phục được.',
      ),
    ).toBeTruthy();
    expect(
      within(dialog).getByText(
        'an.nguyen (Owner) nhận thông báo và email kèm lý do.',
      ),
    ).toBeTruthy();
    expect(within(dialog).getByText('3 việc đang chờ sẽ đóng.')).toBeTruthy();
    const go = within(dialog).getByRole('button', { name: 'Gỡ server' });
    fireEvent.change(
      within(dialog).getByLabelText('Gõ tên server để xác nhận'),
      {
        target: { value: 'ôn thi giải tích 2' },
      },
    );
    expect((go as HTMLButtonElement).disabled).toBe(true);
    expect(repo.remove).not.toHaveBeenCalled();
  });

  it('removed: the receipt in place, the strip and the history change, no next button', async () => {
    repo.detail.mockResolvedValue(soiKeo());
    repo.remove.mockResolvedValue({
      server: soiKeo({
        state: {
          kind: 'removed',
          at: '2026-10-19T15:03:00Z',
          reason: 'spam',
        },
        history: [removal],
      }),
      log_id: '900',
    });
    open('/servers/52');
    await screen.findByText('Không có việc nào đang chờ.');
    chooseRemove();
    pickReason('Spam hoặc quảng cáo');
    fireEvent.change(screen.getByLabelText(/Lời nhắn cho vu.dang/), {
      target: { value: 'Server chia sẻ kèo cá độ.' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Gỡ server Soi kèo bóng đá' }),
    );
    const dialog = screen.getByRole('alertdialog');
    fireEvent.change(
      within(dialog).getByLabelText('Gõ tên server để xác nhận'),
      {
        target: { value: 'Soi kèo bóng đá' },
      },
    );
    fireEvent.click(within(dialog).getByRole('button', { name: 'Gỡ server' }));

    await waitFor(() =>
      expect(
        screen.getAllByText('Hiếu đã gỡ server Soi kèo bóng đá').length,
      ).toBeGreaterThan(0),
    );
    expect(repo.remove).toHaveBeenCalledWith('52', {
      reason: 'spam',
      message: 'Server chia sẻ kèo cá độ.',
      note: null,
      confirm_name: 'Soi kèo bóng đá',
    });
    expect(screen.getByText('Đã gỡ ngày 19/10/2026')).toBeTruthy();
    expect(screen.getByText('lúc 22:03')).toBeTruthy();
    expect(screen.getByText('Lý do gỡ')).toBeTruthy();
    expect(screen.getByText('Lịch sử xử lý (1)')).toBeTruthy();
    expect(screen.getByText('Từ trang server')).toBeTruthy();
    expect(
      screen
        .getByRole('link', { name: /Xem trong Nhật ký/ })
        .getAttribute('href'),
    ).toBe('/audit-logs?entry=900');
    expect(
      screen.queryByRole('button', { name: /Hành động khác|Sang việc/ }),
    ).toBeNull();
  });

  it('removed-earlier: read only, the text block in place of the panel', async () => {
    repo.detail.mockResolvedValue(
      soiKeo({
        state: {
          kind: 'removed',
          at: '2026-10-19T14:48:00Z',
          reason: 'cheating',
        },
        history: [{ ...removal, case_no: 58 }],
      }),
    );
    open('/servers/52');
    await screen.findByText('Đã gỡ ngày 19/10/2026');
    expect(screen.getByText('Gian lận học tập')).toBeTruthy();
    expect(screen.getByRole('link', { name: '#58' })).toBeTruthy();
    expect(
      screen.getByText(
        'Server đã bị gỡ nên không còn hành động nào. Thành viên không vào được nữa và Owner không khôi phục được.',
      ),
    ).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Quyết định' })).toBeNull();
  });

  it('owner-deleted: "Chờ xóa tới", the line under Gỡ server, and the dialog\'s pending sentence', async () => {
    repo.detail.mockResolvedValue(
      onThiGT2({
        state: { kind: 'owner_deleted', restore_until: '2026-11-18T04:20:00Z' },
      }),
    );
    open();
    await screen.findByText('Chờ xóa tới 18/11/2026');
    expect(screen.getByText('lúc 11:20')).toBeTruthy();
    expect(
      screen.getByText(
        'Server đang chờ xóa; gỡ thì Owner không khôi phục được nữa.',
      ),
    ).toBeTruthy();
    chooseRemove();
    pickReason('Lừa đảo');
    fireEvent.click(
      screen.getByRole('button', { name: 'Gỡ server Ôn thi Giải tích 2' }),
    );
    expect(
      within(screen.getByRole('alertdialog')).getByText(
        'Server đang chờ xóa. Gỡ thì Owner không khôi phục được nữa.',
      ),
    ).toBeTruthy();
  });

  it('renamed-while-confirming: 40910 keeps the dialog, asks for the new name', async () => {
    repo.remove.mockRejectedValue(
      apiError(409, ErrorCode.AdminSubjectChanged, {
        errors: { confirm_name: [{ code: 'NAME_CHANGED', message: 'GT2' }] },
      }),
    );
    open();
    await screen.findByText('Báo cáo đang chờ (3)');
    repo.detail.mockResolvedValue(onThiGT2({ name: 'GT2' }));
    chooseRemove();
    pickReason('Lừa đảo');
    fireEvent.click(
      screen.getByRole('button', { name: 'Gỡ server Ôn thi Giải tích 2' }),
    );
    const dialog = screen.getByRole('alertdialog');
    fireEvent.change(
      within(dialog).getByLabelText('Gõ tên server để xác nhận'),
      {
        target: { value: 'Ôn thi Giải tích 2' },
      },
    );
    fireEvent.click(within(dialog).getByRole('button', { name: 'Gỡ server' }));
    await screen.findByText('Tên server vừa đổi thành “GT2”. Gõ lại tên mới.');
    expect(screen.getByRole('alertdialog')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('GT2');
  });

  it('not-found', async () => {
    repo.detail.mockRejectedValue(apiError(404, ErrorCode.NotFound));
    const router = open('/servers/999');
    await screen.findByText('Không có server này');
    fireEvent.click(
      screen.getByRole('button', { name: 'Về danh sách server' }),
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/servers'),
    );
  });
});

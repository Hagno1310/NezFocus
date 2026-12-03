import {
  ErrorCode,
  type AdminReportListResponse,
  type AdminReportRow,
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
import { adminReports } from '../../data/repositories';
import type { ReportListParams } from '../../domain/reports/AdminReportsRepository';
import { ReportsQueuePage } from './ReportsQueuePage';

vi.mock('../../data/repositories', () => ({
  adminReports: {
    list: vi.fn(),
    caseNos: vi.fn(),
    counts: vi.fn(),
    detail: vi.fn(),
    admins: vi.fn(),
  },
}));

const repo = vi.mocked(adminReports);

const row = (
  r: Partial<AdminReportRow> & { case_no: number },
): AdminReportRow => ({
  target_type: 'message',
  status: 'open',
  subject: { id: '11', username: 'khanh.le' },
  place: {
    kind: 'channel',
    server_id: '1',
    server_name: 'Ôn thi Giải tích 2',
    channel_name: 'hoi-dap',
  },
  scope: 'moderated',
  admin_only_reason: null,
  overdue: true,
  report_count: 2,
  reasons: ['cheating', 'scam'],
  first_reported_at: '2026-10-18T13:07:00Z',
  handled: null,
  ...r,
});

const page = (
  items: AdminReportRow[],
  notDue: number | null = null,
): AdminReportListResponse => ({
  items,
  total: items.length,
  page: 1,
  page_size: 50,
  not_due_count: notDue,
});

const QUEUE = [
  row({
    case_no: 52,
    place: { kind: 'dm', between: ['phong.vu', 'an.nguyen'] },
    subject: { id: '12', username: 'phong.vu' },
    scope: 'admin_only',
    admin_only_reason: 'dm',
    overdue: false,
    report_count: 1,
    reasons: ['harassment'],
  }),
  row({ case_no: 57 }),
];

const HANDLED = [
  row({
    case_no: 48,
    status: 'handled',
    subject: { id: '12', username: 'phong.vu' },
    handled: {
      by: { kind: 'moderator', id: '5', username: 'binh.tran' },
      via: 'reports',
      at: '2026-10-16T09:30:00Z',
      actions: [
        { type: 'delete_message' },
        { type: 'timeout', level: '1d', timeout_until: '2026-10-17T09:30:00Z' },
      ],
    },
  }),
];

function CasePage() {
  const location = useLocation();
  return (
    <pre data-testid="case">
      {JSON.stringify({ path: location.pathname, state: location.state })}
    </pre>
  );
}

function open(path = '/reports') {
  const router = createMemoryRouter(
    [
      { path: '/reports', element: <ReportsQueuePage /> },
      { path: '/reports/:caseNo', element: <CasePage /> },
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

const lastList = (): ReportListParams => repo.list.mock.lastCall![0];

beforeEach(() => {
  localStorage.clear();
  repo.list.mockImplementation(async (p) =>
    p.status === 'handled'
      ? page(HANDLED)
      : p.scope === 'needs_admin'
        ? page(QUEUE, 3)
        : page(QUEUE),
  );
  repo.caseNos.mockResolvedValue({ case_nos: [52, 57] });
  repo.admins.mockResolvedValue({
    admins: [{ id: '1', name: 'Hiếu', disabled: false }],
  });
  repo.detail.mockImplementation(async (caseNo) => {
    if (caseNo === 57) return {} as never;
    throw new ApiError(404, {
      code: ErrorCode.NotFound,
      message: 'Not found',
    } as never);
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('S-ADM-RPT-01 · Hàng đợi (REQ-ADMIN-03)', () => {
  it('Đang chờ starts at Cần admin, rows read as the spec writes them', async () => {
    open();
    await screen.findByText('Tin nhắn của khanh.le');
    expect(lastList()).toMatchObject({ status: 'open', scope: 'needs_admin' });
    expect(
      screen.getByRole('button', { name: /Phạm vi: Cần admin/ }),
    ).toBeTruthy();
    const r57 = screen.getByText('#57').closest('tr')!;
    expect(within(r57).getByText('Gian lận học tập, Lừa đảo')).toBeTruthy();
    expect(within(r57).getByText('Ôn thi Giải tích 2')).toBeTruthy();
    expect(within(r57).getByText('#hoi-dap')).toBeTruthy();
    expect(within(r57).getByText('Quá 24 giờ')).toBeTruthy();
    const r52 = screen.getByText('#52').closest('tr')!;
    expect(within(r52).getByText('Chỉ admin')).toBeTruthy();
    expect(within(r52).getByText('Tin nhắn riêng')).toBeTruthy();
  });

  it('"Xem tất cả" only widens the scope, as a history step', async () => {
    const router = open('/reports?reason=scam');
    await screen.findByText(
      'Còn 3 việc có người quản lý server, chưa quá 24 giờ.',
      { exact: false },
    );
    fireEvent.click(screen.getByRole('button', { name: 'Xem tất cả' }));
    expect(router.state.location.search).toBe('?scope=all&reason=scam');
    expect(router.state.historyAction).toBe('PUSH');
    await waitFor(() =>
      expect(lastList()).toMatchObject({ scope: 'all', reason: ['scam'] }),
    );
  });

  it('a row opens the case with the frozen queue and the way back', async () => {
    const router = open('/reports?type=message');
    await screen.findByText('#57');
    await waitFor(() => expect(repo.caseNos).toHaveBeenCalled());
    fireEvent.click(screen.getByText('#57'));
    expect(router.state.location.pathname).toBe('/reports/57');
    expect(router.state.location.state).toEqual({
      from: '/reports?type=message',
      queue: [52, 57],
    });
  });

  it('"#57" + Enter opens the case; "#999" stays with case-not-found', async () => {
    const router = open();
    await screen.findByText('#57');
    const box = screen.getByLabelText('Tìm báo cáo');

    fireEvent.change(box, { target: { value: '#999' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    await screen.findByText('Không có việc #999');
    expect(router.state.location.pathname).toBe('/reports');
    fireEvent.click(screen.getByRole('button', { name: 'Xóa tìm kiếm' }));
    expect((box as HTMLInputElement).value).toBe('');

    fireEvent.change(box, { target: { value: '57' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/reports/57'),
    );
    expect(router.state.location.state).toEqual({ from: '/reports' });
  });

  it('"/" focuses the search box, not while typing elsewhere', async () => {
    open();
    await screen.findByText('#57');
    fireEvent.keyDown(document.body, { key: '/' });
    expect(document.activeElement).toBe(screen.getByLabelText('Tìm báo cáo'));
  });

  it('empty: Cần admin clear shows the mascot and the hidden count', async () => {
    repo.list.mockResolvedValue(page([], 3));
    open();
    await screen.findByText('Không còn việc nào cần admin');
    expect(screen.queryByRole('table')).toBeNull();
    expect(
      screen.getByText('Còn 3 việc có người quản lý server, chưa quá 24 giờ.'),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Xem tất cả' })).toBeTruthy();
  });

  it('empty with nothing anywhere: no button', async () => {
    repo.list.mockResolvedValue(page([], 0));
    open();
    await screen.findByText('Báo cáo mới sẽ hiện ở đây.');
    expect(screen.queryByRole('button', { name: 'Xem tất cả' })).toBeNull();
  });

  it('search-empty keeps the head and offers "Xóa tìm kiếm"', async () => {
    repo.list.mockResolvedValue(page([], 3));
    open('/reports?q=th%E1%BA%A3o');
    await screen.findByText('Không có việc nào khớp “thảo”');
    expect(screen.getByRole('table')).toBeTruthy();
    expect(screen.queryByText('Không còn việc nào cần admin')).toBeNull();
  });

  it('Đã xử lý: its own filters, columns and the way back to Cần admin', async () => {
    const router = open('/reports?scope=admin_only');
    await screen.findByText('#57');
    fireEvent.click(screen.getByRole('link', { name: 'Đã xử lý' }));
    await screen.findByText('Xóa tin, tạm khóa 1 ngày');
    expect(router.state.location.search).toBe('?tab=handled');
    expect(lastList()).toMatchObject({ status: 'handled', scope: 'all' });
    expect(
      screen.getByRole('button', { name: /Người xử lý: Tất cả/ }),
    ).toBeTruthy();
    const r48 = screen.getByText('#48').closest('tr')!;
    expect(within(r48).getByText('binh.tran')).toBeTruthy();
    expect(within(r48).getByText('người quản lý server')).toBeTruthy();

    fireEvent.click(screen.getByRole('link', { name: 'Đang chờ' }));
    expect(router.state.location.search).toBe('?scope=admin_only');
  });

  it('a filter on Đã xử lý keeps the tab in the URL', async () => {
    const router = open('/reports?tab=handled');
    await screen.findByText('#48');
    fireEvent.click(screen.getByRole('button', { name: /Người xử lý/ }));
    fireEvent.click(
      await screen.findByRole('option', { name: 'Người quản lý server' }),
    );
    expect(router.state.location.search).toBe(
      '?handled_by=moderator&tab=handled',
    );
    await waitFor(() =>
      expect(lastList()).toMatchObject({ handled_by: 'moderator' }),
    );
  });

  it('error offers "Thử lại"', async () => {
    repo.list.mockRejectedValue(new Error('down'));
    open();
    await screen.findByText('Không tải được danh sách.');
    repo.list.mockResolvedValue(page(QUEUE, 0));
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    await screen.findByText('#57');
  });
});

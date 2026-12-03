import { ErrorCode, type AdminReportDetail } from '@nezfocus/shared';
import { QueryClientProvider } from '@tanstack/react-query';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { createQueryClient } from '../../../app/queryClient';
import { ApiError } from '../../../data/api/client';
import { adminReports } from '../../../data/repositories';
import { case57 } from '../../../domain/reports/caseFixture';
import { keepDrafts } from '../../session/drafts';
import { ReportCasePage } from './ReportCasePage';

vi.mock('../../../data/repositories', () => ({
  adminReports: { detail: vi.fn(), act: vi.fn() },
}));
vi.mock('../../session/session', () => ({
  useSession: () => ({
    admin: { id: '1', email: 'hieu@example.com', display_name: 'Hiếu' },
    signOut: vi.fn(),
  }),
}));

const repo = vi.mocked(adminReports);
const NOW = new Date('2026-10-19T14:46:00Z');

const handledBy = (
  d: AdminReportDetail,
  by: NonNullable<AdminReportDetail['receipt']>['by'],
  over: Partial<NonNullable<AdminReportDetail['receipt']>> = {},
): AdminReportDetail => ({
  ...d,
  status: 'handled',
  receipt: {
    by,
    via: by.kind === 'admin' ? 'admin' : 'reports',
    at: '2026-10-19T14:46:00Z',
    actions: [{ type: 'dismiss' }],
    reason: null,
    message: null,
    note: null,
    audit_log_id: '900',
    ...over,
  },
});
const HIEU = { kind: 'admin' as const, id: '1', name: 'Hiếu' };

const apiError = (status: number, code: number, extra = {}) =>
  new ApiError(status, { code, message: 'x', ...extra } as never);

function open(path = '/reports/57', state?: unknown) {
  const router = createMemoryRouter(
    [
      { path: '/reports', element: <p>Hàng đợi</p> },
      { path: '/reports/:caseNo', element: <ReportCasePage /> },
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

const QUEUE = { from: '/reports?type=message', queue: [52, 57, 58] };
// The sentence is also read out through the panel's live region.
const receipt = (sentence: string) =>
  waitFor(() =>
    expect(screen.getAllByText(sentence).length).toBeGreaterThan(0),
  );
const panel = () => screen.getByRole('region', { name: 'Quyết định' });
const choose = (name: string) =>
  fireEvent.click(within(panel()).getByRole('radio', { name }));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
  sessionStorage.clear();
  repo.detail.mockResolvedValue(case57());
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.useRealTimers();
});

describe('S-ADM-RPT-02 · tin nhắn (REQ-ADMIN-03)', () => {
  it('default: header, strip, evidence and the panel as the frame draws them', async () => {
    open('/reports/57', QUEUE);
    const title = await screen.findByRole('heading', { level: 1 });
    expect(title.textContent).toBe('#57 Tin nhắn của khanh.le');
    expect(document.activeElement).toBe(title);
    expect(screen.getByText('Quá 24 giờ')).toBeTruthy();
    expect(screen.getByText('Việc 2 / 3')).toBeTruthy();
    expect(screen.getByText('#hoi-dap')).toBeTruthy();
    expect(screen.getByText('Admin và người quản lý server')).toBeTruthy();
    expect(
      screen.getByText('Ai xử lý trước thì việc đóng ở cả hai'),
    ).toBeTruthy();
    expect(screen.getByText('Tin bị báo cáo')).toBeTruthy();
    expect(
      screen.getByText(
        'Tên người báo cáo chỉ admin thấy. khanh.le và người quản lý server không thấy.',
      ),
    ).toBeTruthy();
    expect(
      screen.getByText('“Bán đề thi có đáp án ngay trong nhóm ôn thi”'),
    ).toBeTruthy();
    expect(screen.getByText('Không có mô tả')).toBeTruthy();
    expect(screen.getByText('Tin vẫn còn trong kênh')).toBeTruthy();
    expect(screen.getByText('Vẫn ở Ôn thi Giải tích 2')).toBeTruthy();
    expect(
      (
        screen.getByRole('button', {
          name: 'Chọn một hành động',
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
  });

  it("the button follows the choice; the reason starts at the first report's", async () => {
    open();
    await screen.findByText('Tin vẫn còn trong kênh');
    choose('Bỏ qua');
    expect(
      screen.getByRole('button', { name: 'Bỏ qua 2 báo cáo' }),
    ).toBeTruthy();
    choose('Khóa tài khoản');
    expect(
      screen.getByRole('button', { name: 'Khóa khanh.le 7 ngày và xóa tin' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', {
        name: 'Lý do khanh.le sẽ thấy Gian lận học tập',
      }),
    ).toBeTruthy();
  });

  it('AC2: Xóa tin → receipt in place, "Sang việc #58" takes the focus', async () => {
    repo.act.mockResolvedValue(
      handledBy(
        case57({
          current: {
            kind: 'message',
            exists: false,
            edited_at: null,
            content: null,
          },
        }),
        HIEU,
        {
          actions: [{ type: 'delete_message' }],
          note: 'Tái phạm sau #23',
        },
      ),
    );
    open('/reports/57', QUEUE);
    await screen.findByText('Tin vẫn còn trong kênh');
    choose('Xóa tin');
    fireEvent.click(
      screen.getByRole('button', { name: 'Xóa tin của khanh.le' }),
    );
    await receipt('Hiếu đã xóa tin');
    expect(repo.act).toHaveBeenCalledWith(57, {
      action: 'delete_message',
      seen: { report_count: 2, message_exists: true },
      note: null,
    });
    expect(screen.getByText('Đã xử lý')).toBeTruthy();
    expect(screen.getByText('Tin đã bị xóa khỏi kênh')).toBeTruthy();
    expect(screen.getByRole('link', { name: '#23' }).getAttribute('href')).toBe(
      '/reports/23',
    );
    expect(
      screen
        .getByRole('link', { name: /Xem trong Nhật ký/ })
        .getAttribute('href'),
    ).toBe('/audit-logs?entry=900');
    const next = screen.getByRole('button', { name: 'Sang việc #58' });
    expect(document.activeElement).toBe(next);
  });

  it('AC4: permanent lock with the message ticked → dialog → one request', async () => {
    repo.act.mockResolvedValue(
      handledBy(case57(), HIEU, {
        actions: [
          { type: 'delete_message' },
          { type: 'suspend', duration: 'permanent', until: null },
        ],
      }),
    );
    open();
    await screen.findByText('Tin vẫn còn trong kênh');
    choose('Khóa tài khoản');
    fireEvent.click(screen.getByRole('radio', { name: 'Vĩnh viễn' }));
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Khóa vĩnh viễn khanh.le và xóa tin',
      }),
    );
    const dialog = await screen.findByRole('alertdialog');
    expect(within(dialog).getByText('Khóa vĩnh viễn khanh.le?')).toBeTruthy();
    expect(
      within(dialog).getByText(/là Owner của Chợ tài liệu K22/),
    ).toBeTruthy();
    expect(
      within(dialog).getByText('Tin bị báo cáo cũng bị xóa.'),
    ).toBeTruthy();
    expect(repo.act).not.toHaveBeenCalled();
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Khóa vĩnh viễn' }),
    );
    await receipt('Hiếu đã khóa vĩnh viễn khanh.le và xóa tin');
    expect(repo.act).toHaveBeenCalledTimes(1);
    expect(repo.act.mock.calls[0]![1]).toMatchObject({
      action: 'suspend',
      duration: 'permanent',
      delete_message: true,
      reason: 'cheating',
    });
  });

  it('AC9: the lock in place is shown; a permanent one warns with the new end', async () => {
    repo.detail.mockResolvedValue(
      case57({
        subject_account: {
          ...case57().subject_account!,
          suspension: { until: null, reason: 'spam' },
        },
      }),
    );
    open();
    await screen.findByText('Bị khóa vĩnh viễn');
    choose('Khóa tài khoản');
    expect(
      screen.getByText(
        'khanh.le đang bị khóa vĩnh viễn. Khóa 7 ngày sẽ thay thế và mở khóa vào 26/10/2026 21:46.',
      ),
    ).toBeTruthy();
  });

  it('40901: shows who closed it first', async () => {
    repo.act.mockRejectedValue(apiError(409, ErrorCode.Conflict));
    open('/reports/57', QUEUE);
    await screen.findByText('Tin vẫn còn trong kênh');
    repo.detail.mockResolvedValue(
      handledBy(case57(), {
        kind: 'moderator',
        id: '5',
        username: 'binh.tran',
      }),
    );
    choose('Bỏ qua');
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua 2 báo cáo' }));
    await receipt('Người quản lý server binh.tran đã bỏ qua');
    expect(
      screen.getByText('Việc đã được xử lý trước khi bạn xác nhận.'),
    ).toBeTruthy();
    expect(screen.queryByText('Lý do')).toBeNull();
    expect(screen.getByRole('button', { name: 'Sang việc #58' })).toBeTruthy();
  });

  it('40909: reloads, marks the new report, keeps the choice, new count on the button', async () => {
    repo.act.mockRejectedValue(apiError(409, ErrorCode.ReportTargetChanged));
    open();
    await screen.findByText('Tin vẫn còn trong kênh');
    const three = case57({
      report_count: 3,
      reports: [
        ...case57().reports,
        {
          reason: 'spam',
          description: 'Lại bán đề',
          created_at: '2026-10-19T14:40:00Z',
          reporter: { id: '14', username: 'dung.pham' },
        },
      ],
    });
    repo.detail.mockResolvedValue(three);
    choose('Bỏ qua');
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua 2 báo cáo' }));
    await screen.findByText(
      'Có 1 báo cáo mới về việc này. Xem lại trước khi xác nhận.',
    );
    expect(screen.getByText('Mới')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Bỏ qua 3 báo cáo' }),
    ).toBeTruthy();
  });

  it('error: "Chưa xử lý được. Thử lại."', async () => {
    repo.act.mockRejectedValue(new Error('down'));
    open();
    await screen.findByText('Tin vẫn còn trong kênh');
    choose('Bỏ qua');
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua 2 báo cáo' }));
    await screen.findByText('Chưa xử lý được. Thử lại.');
  });

  it('J / K move along the queue; with text typed they ask first', async () => {
    const router = open('/reports/57', QUEUE);
    await screen.findByText('Tin vẫn còn trong kênh');
    choose('Bỏ qua');
    fireEvent.change(screen.getByLabelText(/Ghi chú nội bộ/), {
      target: { value: 'Xem lại sau' },
    });
    act(() => {
      document.body.focus();
    });
    fireEvent.keyDown(document.body, { key: 'j' });
    const dialog = await screen.findByRole('alertdialog');
    expect(
      within(dialog).getByText('Lời nhắn và ghi chú bạn đã gõ cho #57 sẽ mất.'),
    ).toBeTruthy();
    repo.detail.mockResolvedValue(case57({ case_no: 58 }));
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Bỏ và sang việc' }),
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/reports/58'),
    );
    expect(router.state.location.state).toEqual(QUEUE);
  });

  it('message-deleted: "Xóa tin" greyed with its reason', async () => {
    repo.detail.mockResolvedValue(
      case57({
        current: {
          kind: 'message',
          exists: false,
          edited_at: null,
          content: null,
        },
        available_actions: [
          { action: 'dismiss', blocked: null },
          { action: 'delete_message', blocked: 'message_deleted' },
          { action: 'suspend', blocked: null },
        ],
      }),
    );
    open();
    await screen.findByText('Tin đã bị xóa khỏi kênh');
    const del = within(panel()).getByRole('radio', {
      name: /Xóa tin/,
    }) as HTMLButtonElement;
    expect(del.disabled).toBe(true);
    expect(within(panel()).getAllByText('Tin đã bị xóa')).toHaveLength(2);
  });

  it('draft-restored: the choice comes back for the same admin', async () => {
    const draft = {
      action: 'suspend',
      duration: '30d',
      reason: 'harassment',
      deleteMessage: true,
      message: 'Đừng dọa bạn học.',
      note: '',
      missingReason: false,
    };
    sessionStorage.setItem(
      'nezfocus-admin-draft:report:57',
      JSON.stringify({ admin_id: '1', value: draft }),
    );
    open();
    await screen.findByText(
      'Đã khôi phục lựa chọn bạn đang làm dở trước khi phiên đăng nhập kết thúc.',
    );
    expect(
      screen.getByRole('button', { name: 'Khóa khanh.le 30 ngày và xóa tin' }),
    ).toBeTruthy();
    expect(
      (screen.getByLabelText(/Lời nhắn cho khanh.le/) as HTMLTextAreaElement)
        .value,
    ).toBe('Đừng dọa bạn học.');
  });

  it('keeps the open choice when the session ends', async () => {
    open();
    await screen.findByText('Tin vẫn còn trong kênh');
    choose('Xóa tin');
    keepDrafts('1');
    const kept = JSON.parse(
      sessionStorage.getItem('nezfocus-admin-draft:report:57')!,
    );
    expect(kept.value.action).toBe('delete_message');
  });

  it('not-found and load-error', async () => {
    repo.detail.mockRejectedValue(apiError(404, ErrorCode.NotFound));
    open('/reports/999');
    await screen.findByText('Không có việc #999');
    expect(screen.queryByRole('link', { name: /Hàng đợi/ })).toBeNull();
    cleanup();

    repo.detail.mockRejectedValue(new Error('down'));
    open('/reports/57');
    await screen.findByText('Không tải được việc này.', undefined, {
      timeout: 5000,
    }); // the page retries twice first
    expect(screen.getByRole('link', { name: /Hàng đợi/ })).toBeTruthy();
  });
});

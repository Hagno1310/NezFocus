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
import {
  case57,
  profileCase,
  serverCase,
} from '../../../domain/reports/caseFixture';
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
      { path: '/users/:id', element: <p>Người dùng</p> },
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

const HISTORY: NonNullable<AdminReportDetail['subject_account']>['history'] = [
  {
    id: '801',
    action: 'USER_SUSPEND',
    at: '2026-10-19T13:00:00Z',
    admin: { id: '2', name: 'Trâm' },
    case_no: null,
    duration: '1d',
    message_deleted: false,
    reason: 'scam',
    message: null,
    note: null,
    server_name: null,
  },
  {
    id: '700',
    action: 'MESSAGE_DELETE',
    at: '2026-10-10T08:00:00Z',
    admin: { id: '1', name: 'Hiếu' },
    case_no: 23,
    duration: null,
    message_deleted: true,
    reason: null,
    message: null,
    note: 'Lần đầu, xem #23',
    server_name: null,
  },
];

const typeName = (value: string) =>
  fireEvent.change(screen.getByLabelText('Gõ tên server để xác nhận'), {
    target: { value },
  });

describe('S-ADM-RPT-02 · hồ sơ, server, lịch sử (REQ-ADMIN-03, ADMIN-05)', () => {
  it('profile: the card as reported, no switch while unchanged', async () => {
    repo.detail.mockResolvedValue(profileCase());
    open('/reports/61');
    const title = await screen.findByRole('heading', { level: 1 });
    expect(title.textContent).toBe('#61 Hồ sơ của nam.ho');
    expect(
      screen.getByText(
        'Ảnh chụp hồ sơ lúc báo cáo, không đổi dù hồ sơ được sửa sau đó.',
      ),
    ).toBeTruthy();
    expect(screen.getByText('Nam')).toBeTruthy();
    expect(
      screen.getByText('Bán tài khoản premium giá rẻ, inbox'),
    ).toBeTruthy();
    expect(screen.queryByRole('radio', { name: 'Hiện tại' })).toBeNull();
    expect(screen.getByText('Chưa từng bị admin xử lý')).toBeTruthy();
    expect(
      within(panel()).getByRole('radio', { name: 'Đặt lại hồ sơ' }),
    ).toBeTruthy();
  });

  it('profile-changed: first card line, "Hiện tại" swaps the card in place', async () => {
    repo.detail.mockResolvedValue(
      profileCase({
        current: {
          kind: 'user',
          changed: true,
          user: {
            username: 'nam.ho',
            display_name: 'Nam',
            avatar: null,
            bio: 'Sinh viên K22, thích học nhóm.',
          },
        },
      }),
    );
    open('/reports/61');
    await screen.findByText('Hồ sơ đã đổi sau khi báo cáo');
    const card = screen.getByRole('region', { name: 'Người bị báo cáo' });
    expect(within(card).getAllByRole('listitem')[0]!.textContent).toBe(
      'Hồ sơ đã đổi sau khi báo cáo',
    ); // #34 C9
    expect(screen.getByText('Đã đổi sau khi báo cáo: giới thiệu')).toBeTruthy();
    expect(
      screen.getByText('Bán tài khoản premium giá rẻ, inbox'),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: 'Hiện tại' }));
    expect(screen.getByText('Bản hiện tại')).toBeTruthy();
    expect(screen.getByText('Sinh viên K22, thích học nhóm.')).toBeTruthy();
    expect(screen.getByText('Đã đổi sau khi báo cáo: giới thiệu')).toBeTruthy();
  });

  it('message-edited: "Hiện tại" changes only the reported bubble', async () => {
    repo.detail.mockResolvedValue(
      case57({
        current: {
          kind: 'message',
          exists: true,
          edited_at: '2026-10-19T01:12:00Z',
          content: 'Ai cần tài liệu ôn thi thì inbox mình nhé',
        },
      }),
    );
    open();
    await screen.findByText('Tin đã được sửa sau khi báo cáo');
    expect(screen.getByText(/^Tin đã được sửa lúc /)).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: 'Hiện tại' }));
    expect(
      screen.getByText('Ai cần tài liệu ôn thi thì inbox mình nhé'),
    ).toBeTruthy();
    expect(screen.queryByText('Bán đề thi giữa kỳ có đáp án 50k')).toBeNull();
    expect(screen.getByText('Đề chưa thi thì làm gì có đáp án')).toBeTruthy();
    expect(screen.getByText('Tin bị báo cáo')).toBeTruthy();
  });

  it('server: card lines, then Gỡ server asks for the name (ADMIN-05 AC2 âm) and sends it', async () => {
    repo.act.mockResolvedValue(
      handledBy(serverCase(), HIEU, {
        actions: [{ type: 'remove_server' }],
        reason: 'scam',
      }),
    );
    repo.detail.mockResolvedValue(serverCase());
    open('/reports/59');
    await screen.findByText('Chưa từng bị gỡ');
    const card = screen.getByRole('region', { name: 'Server bị báo cáo' });
    expect(within(card).getByText('41 thành viên')).toBeTruthy();
    expect(within(card).getByText('Owner: khanh.le')).toBeTruthy();
    expect(within(card).getByRole('link').getAttribute('href')).toBe(
      '/servers/58',
    );

    choose('Gỡ server');
    fireEvent.click(
      screen.getByRole('button', { name: 'Gỡ server Chợ tài liệu K22' }),
    );
    const dialog = await screen.findByRole('alertdialog', {
      name: 'Gỡ server Chợ tài liệu K22?',
    });
    expect(
      within(dialog).getByText(
        '41 thành viên mất server này ngay. Phòng học và cuộc gọi đang diễn ra trong server kết thúc. Không khôi phục được.',
      ),
    ).toBeTruthy();
    expect(
      within(dialog).getByText(
        'khanh.le (Owner) nhận thông báo và email kèm lý do.',
      ),
    ).toBeTruthy();
    const confirm = within(dialog).getByRole('button', {
      name: 'Gỡ server',
    }) as HTMLButtonElement;
    typeName('Chợ tài liệu');
    expect(confirm.disabled).toBe(true);
    typeName('Chợ tài liệu K22');
    expect(confirm.disabled).toBe(false);
    fireEvent.click(confirm);
    await waitFor(() => expect(repo.act).toHaveBeenCalledTimes(1));
    expect(repo.act).toHaveBeenCalledWith(59, {
      action: 'remove_server',
      seen: { report_count: 1, message_exists: null },
      note: null,
      reason: 'scam',
      message: null,
      confirm_name: 'Chợ tài liệu K22',
    });
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(screen.getByText('Đã xử lý')).toBeTruthy();
  });

  it('renamed-while-confirming (40910): the dialog asks for the new name', async () => {
    const renamed = serverCase({
      current: {
        kind: 'server',
        changed: true,
        server: { name: 'Thư viện K22', icon_url: null, member_count: 43 },
        owner: { id: '11', username: 'khanh.le' },
        deleted_at: null,
        removed_at: null,
      },
    });
    repo.detail.mockResolvedValueOnce(serverCase()).mockResolvedValue(renamed);
    repo.act.mockRejectedValueOnce(
      apiError(409, ErrorCode.AdminSubjectChanged, {
        errors: {
          confirm_name: [{ code: 'NAME_CHANGED', message: 'Thư viện K22' }],
        },
      }),
    );
    open('/reports/59');
    await screen.findByText('Chưa từng bị gỡ');
    choose('Gỡ server');
    fireEvent.click(
      screen.getByRole('button', { name: 'Gỡ server Chợ tài liệu K22' }),
    );
    typeName('Chợ tài liệu K22');
    fireEvent.click(screen.getByRole('button', { name: 'Gỡ server' }));

    const dialog = await screen.findByRole('alertdialog', {
      name: 'Gỡ server Thư viện K22?',
    });
    const field = within(dialog).getByLabelText(
      'Gõ tên server để xác nhận',
    ) as HTMLInputElement;
    expect(field.value).toBe('Chợ tài liệu K22');
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(
      within(dialog).getByText(
        'Tên server vừa đổi thành “Thư viện K22”. Gõ lại tên mới.',
      ),
    ).toBeTruthy();
    const confirm = within(dialog).getByRole('button', {
      name: 'Gỡ server',
    }) as HTMLButtonElement;
    expect(confirm.disabled).toBe(true);
    expect(screen.getByText('Server đã đổi sau khi báo cáo')).toBeTruthy();

    typeName('Thư viện K22');
    expect(confirm.disabled).toBe(false);
    expect(field.getAttribute('aria-invalid')).toBeNull();
  });

  it('server-deleted-by-owner: the line, the note under Gỡ server, the dialog sentence', async () => {
    repo.detail.mockResolvedValue(
      serverCase({
        current: {
          kind: 'server',
          changed: false,
          server: {
            name: 'Chợ tài liệu K22',
            icon_url: null,
            member_count: 41,
          },
          owner: { id: '11', username: 'khanh.le' },
          deleted_at: '2026-10-19T04:20:00Z',
          removed_at: null,
        },
      }),
    );
    open('/reports/59');
    await screen.findByText(/^Owner đã xóa server lúc /);
    expect(
      within(panel()).getByText(
        'Server đang chờ xóa; gỡ thì Owner không khôi phục được nữa.',
      ),
    ).toBeTruthy();
    // The note stays in the option's accessible name; the option is still on.
    fireEvent.click(within(panel()).getByRole('radio', { name: /^Gỡ server/ }));
    fireEvent.click(
      screen.getByRole('button', { name: 'Gỡ server Chợ tài liệu K22' }),
    );
    const dialog = await screen.findByRole('alertdialog');
    expect(
      within(dialog).getByText(
        'Server đang chờ xóa. Gỡ thì Owner không khôi phục được nữa.',
      ),
    ).toBeTruthy();
    expect(within(dialog).queryByText(/thành viên mất server/)).toBeNull();
  });

  it('history-open: C-56 popover, six rows each, Esc closes back on "Xem"', async () => {
    repo.detail.mockResolvedValue(
      case57({
        subject_account: { ...case57().subject_account!, history: HISTORY },
      }),
    );
    open();
    await screen.findByText('Bị admin xử lý 2 lần');
    const xem = screen.getByRole('button', {
      name: 'Xem lịch sử xử lý của khanh.le',
    });
    expect(xem.getAttribute('aria-expanded')).toBe('false');
    choose('Xóa tin');
    fireEvent.click(xem);

    const pop = screen.getByRole('dialog', {
      name: 'Lịch sử xử lý của khanh.le',
    });
    expect(xem.getAttribute('aria-expanded')).toBe('true');
    expect(within(pop).getByText('Chỉ tính các lần admin xử lý.')).toBeTruthy();
    expect(within(pop).getByText('Khóa tài khoản 1 ngày')).toBeTruthy();
    expect(within(pop).getByText('Từ trang người dùng')).toBeTruthy();
    expect(within(pop).getAllByText('Lời nhắn')).toHaveLength(2);
    expect(within(pop).getAllByText('–').length).toBeGreaterThanOrEqual(4);
    expect(
      within(pop)
        .getAllByRole('link', { name: '#23' })[0]!
        .getAttribute('href'),
    ).toBe('/reports/23');
    expect(
      within(pop)
        .getByRole('link', { name: /Mở trang người dùng/ })
        .getAttribute('href'),
    ).toBe('/users/11');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(xem);
    // The panel keeps its choice (C-56).
    expect(
      screen.getByRole('button', { name: 'Xóa tin của khanh.le' }),
    ).toBeTruthy();
  });

  it('history links ask first when text is typed', async () => {
    repo.detail.mockResolvedValue(
      case57({
        subject_account: { ...case57().subject_account!, history: HISTORY },
      }),
    );
    const router = open('/reports/57', QUEUE);
    await screen.findByText('Bị admin xử lý 2 lần');
    choose('Bỏ qua');
    fireEvent.change(screen.getByLabelText(/Ghi chú nội bộ/), {
      target: { value: 'Xem lại sau' },
    });
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Xem lịch sử xử lý của khanh.le',
      }),
    );
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('link', {
        name: /Mở trang người dùng/,
      }),
    );
    const dialog = await screen.findByRole('alertdialog');
    expect(router.state.location.pathname).toBe('/reports/57');
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Bỏ và rời trang' }),
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/users/11'),
    );
  });

  it('subject-deleted: no link, no history line', async () => {
    repo.detail.mockResolvedValue(
      case57({
        subject_account: {
          ...case57().subject_account!,
          username: null,
          status: 'deleted',
        },
      }),
    );
    open();
    await screen.findByText('Tin vẫn còn trong kênh');
    const card = screen.getByRole('region', { name: 'Người bị báo cáo' });
    expect(within(card).getAllByText('Tài khoản đã bị xóa').length).toBe(2);
    expect(within(card).queryByRole('link')).toBeNull();
    expect(within(card).queryByText(/admin xử lý/)).toBeNull();
  });

  it('many-reports: five, then "Xem thêm {n} báo cáo"', async () => {
    const one = case57().reports[1]!;
    const reports = Array.from({ length: 7 }, (_, i) => ({
      ...one,
      created_at: `2026-10-18T13:${10 + i}:00Z`,
    }));
    repo.detail.mockResolvedValue(case57({ reports, report_count: 7 }));
    open();
    const more = await screen.findByRole('button', {
      name: /Xem thêm 2 báo cáo/,
    });
    expect(screen.getAllByText('mai.tran')).toHaveLength(5);
    fireEvent.click(more);
    expect(screen.getAllByText('mai.tran')).toHaveLength(7);
  });
});

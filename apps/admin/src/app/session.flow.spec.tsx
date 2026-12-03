import { QueryClientProvider } from '@tanstack/react-query';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import type { FakeAdminAuthRepository } from '../data/auth/FakeAdminAuthRepository';
import { adminAuth } from '../data/repositories';
import { registerDraft, takeDraft } from '../features/session/drafts';
import { createQueryClient } from './queryClient';
import { routes } from './routes';

const ended = vi.hoisted(() => new Set<(reason?: string) => void>());

vi.mock('../data/repositories', async () => {
  const { FakeAdminAuthRepository } =
    await import('../data/auth/FakeAdminAuthRepository');
  return {
    adminAuth: new FakeAdminAuthRepository({ signedIn: false }),
    // The sidebar badge and the queue page; this flow is about the session, not the reports.
    adminReports: {
      counts: async () => ({ needs_admin: 0, open: 0 }),
      list: async () => ({
        items: [],
        total: 0,
        page: 1,
        page_size: 50,
        not_due_count: 0,
      }),
      caseNos: async () => ({ case_nos: [] }),
      admins: async () => ({ admins: [] }),
    },
    // Stands in for the ApiClient's 40100 hook.
    onSessionEnded: (listener: (reason?: string) => void) => {
      ended.add(listener);
      return () => ended.delete(listener);
    },
    serverClockOffset: () => 0,
  };
});

const fake = adminAuth as FakeAdminAuthRepository;
const PASSWORD = 'NezFocus@2026';
const HIEU = 'hieupt1003@gmail.com';
const TRAM = 'tramnguyen.ops@gmail.com';

function open(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
}

const emailBox = () => screen.getByLabelText('Email') as HTMLInputElement;
const passwordBox = () => screen.getByLabelText('Mật khẩu') as HTMLInputElement;
const submitButton = () => screen.getByRole('button', { name: 'Đăng nhập' });

function signIn(email: string, password: string) {
  fireEvent.change(emailBox(), { target: { value: email } });
  fireEvent.change(passwordBox(), { target: { value: password } });
  fireEvent.click(submitButton());
}

// The backend ended the session; the page's next call gets 40100 with the reason.
function serverEnds(reason: 'expired' | 'password_reset' | 'disabled') {
  fake.end(reason);
  act(() => ended.forEach((listener) => listener(reason)));
}

const heading = (name: string) => screen.findByRole('heading', { name });

beforeEach(() => {
  fake.failWith(null);
  fake.end();
  sessionStorage.clear();
});
afterEach(cleanup);

describe('S-ADM-AUTH-01 sign-in (REQ-ADMIN-01)', () => {
  it('a user account gets the wrong-credentials sentence; password cleared, email kept (AC1)', async () => {
    open('/login');
    await screen.findByLabelText('Email');
    signIn('an.nguyen@gmail.com', PASSWORD);

    expect(
      await screen.findByText('Email hoặc mật khẩu không đúng.'),
    ).toBeTruthy();
    expect(emailBox().value).toBe('an.nguyen@gmail.com');
    expect(passwordBox().value).toBe('');
    expect(document.activeElement).toBe(passwordBox());
  });

  it('a disabled admin with the right password is told so (AC2)', async () => {
    open('/login');
    await screen.findByLabelText('Email');
    signIn(TRAM, PASSWORD);

    expect(
      await screen.findByText('Tài khoản quản trị này đã bị vô hiệu hóa.'),
    ).toBeTruthy();
    expect(passwordBox().value).toBe('');
  });

  it('checks the fields without calling the API, focus on the first wrong one', async () => {
    const login = vi.spyOn(fake, 'login');
    open('/login');
    await screen.findByLabelText('Email');
    signIn('hieupt1003@gmail', '');

    expect(screen.getByText('Email chưa đúng định dạng.')).toBeTruthy();
    expect(screen.getByText('Nhập mật khẩu.')).toBeTruthy();
    expect(document.activeElement).toBe(emailBox());
    expect(login).not.toHaveBeenCalled();
    login.mockRestore();
  });

  it('trims and lowercases the email; autocomplete fits password managers', async () => {
    open('/login');
    await screen.findByLabelText('Email');
    expect(emailBox().autocomplete).toBe('username');
    expect(passwordBox().autocomplete).toBe('current-password');
    expect(document.activeElement).toBe(emailBox());

    signIn('  HieuPT1003@Gmail.com ', PASSWORD);
    expect(await heading('Tổng quan')).toBeTruthy();
  });

  it('ignores a next that leaves the web (AC7)', async () => {
    open('/login?next=https://evil.example');
    await screen.findByLabelText('Email');
    signIn(HIEU, PASSWORD);
    expect(await heading('Tổng quan')).toBeTruthy();
  });

  it('goes to next, replacing /login in the history', async () => {
    const router = open('/login?next=%2Fusers');
    await screen.findByLabelText('Email');
    signIn(HIEU, PASSWORD);

    expect(await heading('Người dùng')).toBeTruthy();
    expect(router.state.historyAction).toBe('REPLACE');
  });

  it('a next with no page opens not-found there', async () => {
    open('/login?next=%2Freprots');
    await screen.findByLabelText('Email');
    signIn(HIEU, PASSWORD);
    expect(await screen.findByText('Không có trang này')).toBeTruthy();
  });

  it('signed in already: /login goes straight on', async () => {
    await fake.login({ email: HIEU, password: PASSWORD });
    open('/login?next=%2Freports');
    expect(await heading('Báo cáo')).toBeTruthy();
  });

  it('waits out a 40029, then the button comes back', async () => {
    fake.blockIp(2280);
    open('/login');
    await screen.findByLabelText('Email');
    signIn(HIEU, PASSWORD);

    expect(
      await screen.findByText(
        'Bạn đã thử sai quá nhiều lần. Thử lại sau 38 phút.',
      ),
    ).toBeTruthy();
    expect(submitButton()).toHaveProperty('disabled', true);

    // D2: a per-email wait lets another email try.
    fireEvent.change(emailBox(), { target: { value: TRAM } });
    expect(submitButton()).toHaveProperty('disabled', false);
    fake.blockIp(0);
  });

  it('no answer from the server: the password stays, focus on the button', async () => {
    open('/login');
    await screen.findByLabelText('Email');
    fake.failWith('network');
    signIn(HIEU, PASSWORD);

    expect(
      await screen.findByText(
        'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.',
      ),
    ).toBeTruthy();
    expect(passwordBox().value).toBe(PASSWORD);
    expect(document.activeElement).toBe(submitButton());
  });

  it('warns about Caps Lock while typing the password', async () => {
    open('/login');
    await screen.findByLabelText('Email');
    fireEvent.keyDown(passwordBox(), { key: 'A', modifierCapsLock: true });
    expect(screen.getByText('Caps Lock đang bật.')).toBeTruthy();
    fireEvent.keyDown(passwordBox(), { key: 'a', modifierCapsLock: false });
    expect(screen.queryByText('Caps Lock đang bật.')).toBeNull();
  });
});

describe('Session ends (spec W4 › Phiên đăng nhập kết thúc)', () => {
  it('without a session the frame sends to sign-in and back after', async () => {
    open('/users?page=2');
    await screen.findByLabelText('Email');
    signIn(HIEU, PASSWORD);
    expect(await heading('Người dùng')).toBeTruthy();
  });

  it('expires_at reached: back to sign-in with the reason and the email (AC3)', async () => {
    await fake.login({ email: HIEU, password: PASSWORD });
    fake.expireIn(0.3);
    const router = open('/reports');
    expect(await heading('Báo cáo')).toBeTruthy();

    expect(
      await screen.findByText(
        'Phiên đăng nhập đã hết hạn sau 12 giờ. Đăng nhập lại để tiếp tục.',
        {},
        { timeout: 2000 },
      ),
    ).toBeTruthy();
    expect(emailBox().value).toBe(HIEU);
    expect(document.activeElement).toBe(passwordBox());
    expect(router.state.location.search).toBe('?next=%2Freports');
  });

  it('a password reset ends it at the next call, email filled (AC6)', async () => {
    await fake.login({ email: HIEU, password: PASSWORD });
    open('/servers');
    expect(await heading('Server')).toBeTruthy();

    serverEnds('password_reset');

    expect(
      await screen.findByText(
        'Mật khẩu của bạn vừa được đặt lại. Đăng nhập bằng mật khẩu mới.',
      ),
    ).toBeTruthy();
    expect(emailBox().value).toBe(HIEU);
  });

  it('disabled while working: a danger notice above the email (W4-EDGE session-disabled)', async () => {
    await fake.login({ email: HIEU, password: PASSWORD });
    open('/');
    expect(await heading('Tổng quan')).toBeTruthy();

    serverEnds('disabled');
    const notice = await screen.findByRole('alert');
    expect(notice.textContent).toBe(
      'Tài khoản quản trị này đã bị vô hiệu hóa.',
    );
  });

  it('keeps an open Decision draft for the same admin only', async () => {
    const draft = { action: 'ban', days: 7 };
    await fake.login({ email: HIEU, password: PASSWORD });
    open('/reports');
    expect(await heading('Báo cáo')).toBeTruthy();
    const unregister = registerDraft('report:52', () => draft);

    serverEnds('expired');
    await screen.findByLabelText('Email');
    unregister();

    expect(takeDraft('report:52', '1')).toEqual(draft);
  });

  it('keeps no draft when the admin signs out themselves', async () => {
    await fake.login({ email: HIEU, password: PASSWORD });
    open('/reports');
    expect(await heading('Báo cáo')).toBeTruthy();
    const unregister = registerDraft('report:52', () => ({ action: 'ban' }));

    fireEvent.click(screen.getByRole('button', { name: /Hiếu/ }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Đăng xuất' }));
    expect(await screen.findByText('Bạn đã đăng xuất.')).toBeTruthy();
    unregister();

    expect(takeDraft('report:52', '1')).toBeNull();
  });

  it('signing out here: "Bạn đã đăng xuất.", no email, other tabs told', async () => {
    const otherTab = new BroadcastChannel('nezfocus-admin-session');
    const heard = vi.fn();
    otherTab.onmessage = (event) => heard(event.data);
    await fake.login({ email: HIEU, password: PASSWORD });
    open('/');
    expect(await heading('Tổng quan')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Hiếu/ }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Đăng xuất' }));

    expect(await screen.findByText('Bạn đã đăng xuất.')).toBeTruthy();
    expect(emailBox().value).toBe('');
    await waitFor(() => expect(heard).toHaveBeenCalledWith('signed_out'));
    otherTab.close();
  });

  it('signing out in another tab sends this one to sign-in at once (Q5)', async () => {
    await fake.login({ email: HIEU, password: PASSWORD });
    open('/');
    expect(await heading('Tổng quan')).toBeTruthy();

    const otherTab = new BroadcastChannel('nezfocus-admin-session');
    fake.end('signed_out');
    otherTab.postMessage('signed_out');

    expect(await screen.findByText('Bạn đã đăng xuất.')).toBeTruthy();
    otherTab.close();
  });

  it('signing in in another tab moves this sign-in page along (B6)', async () => {
    open('/login?next=%2Faudit-logs');
    await screen.findByLabelText('Email');

    const otherTab = new BroadcastChannel('nezfocus-admin-session');
    await fake.login({ email: HIEU, password: PASSWORD });
    otherTab.postMessage('signed_in');

    expect(await heading('Nhật ký')).toBeTruthy();
    otherTab.close();
  });
});

describe('S-ADM-APP-01 frame', () => {
  it('cannot reach the server at boot: boot-error, then "Thử lại"', async () => {
    fake.failWith('network');
    open('/users');
    expect(
      await screen.findByText('Không kết nối được máy chủ quản trị.'),
    ).toBeTruthy();

    fake.failWith(null);
    await fake.login({ email: HIEU, password: PASSWORD });
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    expect(await heading('Người dùng')).toBeTruthy();
  });

  it('shows boot after 300 ms and boot-error after 10 s (B4)', async () => {
    vi.useFakeTimers();
    fake.failWith('hang');
    open('/users');
    await act(() => vi.advanceTimersByTimeAsync(299));
    expect(document.querySelector('[aria-busy="true"]')).toBeNull();
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(document.querySelector('[aria-busy="true"]')).not.toBeNull();
    await act(() => vi.advanceTimersByTimeAsync(9700));
    expect(
      screen.getByText('Không kết nối được máy chủ quản trị.'),
    ).toBeTruthy();
    vi.useRealTimers();
  });

  it('the sign-in page also gives up after 10 s with "Thử lại" (B4)', async () => {
    vi.useFakeTimers();
    fake.failWith('hang');
    open('/login');
    await act(() => vi.advanceTimersByTimeAsync(10_000));
    expect(
      screen.getByText('Không kết nối được máy chủ quản trị.'),
    ).toBeTruthy();

    fake.failWith(null);
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    await act(() => vi.advanceTimersByTimeAsync(100));
    vi.useRealTimers();
    expect(await screen.findByLabelText('Email')).toBeTruthy();
  });

  it('an unknown URL is not-found inside the frame, no sidebar item lit', async () => {
    await fake.login({ email: HIEU, password: PASSWORD });
    open('/reprots');
    expect(await screen.findByText('Không có trang này')).toBeTruthy();
    expect(document.title).toBe('Không có trang này · NezFocus Quản trị');
    expect(document.querySelector('[aria-current="page"]')).toBeNull();
  });

  it('every page of the frame shows crash when it fails to draw', () => {
    const frame = routes[0]!.children![1]!.children!;
    expect(frame.every((route) => route.errorElement)).toBe(true);
  });
});

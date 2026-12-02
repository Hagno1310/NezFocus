import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { AdminSidebar } from './AdminSidebar';

const HIEU = { id: '1', email: 'hieupt1003@gmail.com', display_name: 'Hiếu' };

const renderAt = (
  path: string,
  props: Partial<Parameters<typeof AdminSidebar>[0]> = {},
) => {
  const calls: string[] = [];
  render(
    <MemoryRouter initialEntries={[path]}>
      <AdminSidebar
        admin={HIEU}
        theme="system"
        onTheme={(t) => calls.push(`theme:${t}`)}
        onSignOut={() => calls.push('signOut')}
        {...props}
      />
    </MemoryRouter>,
  );
  return calls;
};

afterEach(cleanup);

describe('AdminSidebar (C-42)', () => {
  it('marks the current page with aria-current, a detail page lights its list', () => {
    renderAt('/reports/57');
    const nav = screen.getByRole('navigation', { name: 'Điều hướng quản trị' });
    const current = nav.querySelectorAll('[aria-current="page"]');
    expect([...current].map((a) => a.textContent)).toEqual(['Báo cáo']);
    expect(
      screen.getByRole('link', { name: 'Tổng quan' }).getAttribute('href'),
    ).toBe('/');
  });

  it('nothing is selected on a page that does not exist', () => {
    renderAt('/reprots');
    expect(document.querySelectorAll('[aria-current="page"]')).toHaveLength(0);
  });

  it('the Báo cáo badge reads the count and says it to screen readers', () => {
    renderAt('/', { reportsWaiting: 12 });
    expect(
      screen.getByRole('link', { name: 'Báo cáo, 12 việc cần admin' })
        .textContent,
    ).toContain('12');
  });

  it('account menu: name, email, the help line, theme choice and sign-out; Esc closes it', () => {
    const calls = renderAt('/');
    const button = screen.getByRole('button', {
      name: 'Tài khoản: Hiếu, mở menu',
    });
    fireEvent.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    const menu = screen.getByRole('menu');
    expect(menu.textContent).toContain('hieupt1003@gmail.com');
    expect(menu.textContent).toContain(
      'Đổi tên hoặc mật khẩu: nhờ người vận hành NezFocus.',
    );
    expect(
      screen
        .getByRole('menuitemradio', { name: 'Theo hệ thống' })
        .getAttribute('aria-checked'),
    ).toBe('true');

    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Tối' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Đăng xuất' }));
    expect(calls).toEqual(['theme:dark', 'signOut']);

    act(() => {
      fireEvent.keyDown(document, { key: 'Escape' });
    });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(button);
  });
});

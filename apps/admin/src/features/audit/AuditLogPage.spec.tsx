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
import { FakeAdminAuditRepository } from '../../data/audit/FakeAdminAuditRepository';
import { adminAudit } from '../../data/repositories';
import { auditRows } from '../../domain/audit/auditFixture';
import { AuditLogPage } from './AuditLogPage';

vi.mock('../../data/repositories', async () => {
  const { FakeAdminAuditRepository: Fake } =
    await import('../../data/audit/FakeAdminAuditRepository');
  const fake = new Fake();
  fake.delayMs = 0;
  return { adminAudit: fake };
});

const fake = adminAudit as FakeAdminAuditRepository;
const A = auditRows('A');
const lockRow = A.find((r) => r.at === '2026-10-19T14:46:00.000Z')!;

function open(path = '/audit-logs') {
  const router = createMemoryRouter(
    [{ path: '/audit-logs', element: <AuditLogPage /> }],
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

const table = () => screen.getByRole('table');
const rows = () =>
  within(table())
    .getAllByRole('row')
    .slice(1)
    .filter((r) => !r.querySelector('dl'));
const query = (router: ReturnType<typeof open>) =>
  Object.fromEntries(new URLSearchParams(router.state.location.search));
const footer = () => document.body.textContent ?? '';

beforeEach(() => {
  fake.world = 'A';
  fake.failing = false;
  localStorage.clear();
});
afterEach(cleanup);

describe('S-ADM-LOG-01 Nhật ký', () => {
  it('default: newest first, 50 a page, the header points at Báo cáo › Đã xử lý', async () => {
    open();
    await waitFor(() => expect(rows()).toHaveLength(50));
    expect(rows()[0]!.textContent).toContain('19/10/2026 22:03');
    expect(rows()[0]!.textContent).toContain('Gỡ server');
    expect(footer()).toContain('trong số 59 mục nhật ký');
    expect(
      screen
        .getByRole('link', { name: 'Báo cáo › Đã xử lý' })
        .getAttribute('href'),
    ).toBe('/reports?tab=handled');
    const lock = rows().find((r) => r.textContent?.includes('21:46'))!;
    expect(lock.textContent).toContain('Khóa tài khoản 7 ngày, xóa tin');
    expect(
      within(lock).getByRole('link', { name: 'khanh.le' }).getAttribute('href'),
    ).toBe('/users/503');
    expect(
      within(lock).getByRole('link', { name: '#57' }).getAttribute('href'),
    ).toBe('/reports/57');
  });

  it('entry: the row comes open and marked; its detail has the message and note links', async () => {
    open(`/audit-logs?entry=${lockRow.id}`);
    const lock = await waitFor(() => {
      const r = rows().find((x) => x.getAttribute('aria-current') === 'true');
      expect(r).toBeDefined();
      return r!;
    });
    expect(lock.textContent).toContain('21:46');
    const detail = within(table()).getByText('Chi tiết').closest('dl')!;
    expect(detail.textContent).toContain(
      'Khóa tới 26/10/2026 lúc 21:46. Đã xóa tin bị báo cáo, đóng 2 báo cáo.',
    );
    expect(detail.textContent).toContain(
      '“Bán đề thi trong nhóm học là vi phạm quy tắc. Lần sau tài khoản sẽ bị khóa lâu hơn.”',
    );
    expect(
      within(detail).getByRole('link', { name: '#23' }).getAttribute('href'),
    ).toBe('/reports/23');
  });

  it('entry on a later page opens that page; changing a filter drops it', async () => {
    const oldest = A.at(-1)!;
    const router = open(`/audit-logs?entry=${oldest.id}`);
    await waitFor(() =>
      expect(
        rows().some((r) => r.getAttribute('aria-current') === 'true'),
      ).toBe(true),
    );
    expect(rows()).toHaveLength(9);
    fireEvent.click(screen.getByRole('button', { name: /^Người làm/ }));
    fireEvent.click(
      screen.getByRole('option', { name: 'Người vận hành (CLI)' }),
    );
    await waitFor(() => expect(rows()).toHaveLength(3));
    expect(query(router)).toEqual({ actor: 'cli' });
  });

  it('a bad value in the link is dropped for the default', async () => {
    open('/audit-logs?actor=moderator&range=1y&from=2026-13-01&entry=abc');
    await waitFor(() => expect(rows()).toHaveLength(50));
    expect(screen.getByRole('button', { name: /^Người làm/ }).textContent).toBe(
      'Người làm: Tất cả',
    );
    expect(screen.getByRole('button', { name: /^Thời gian/ }).textContent).toBe(
      'Thời gian: Mọi lúc',
    );
    expect(screen.queryByText('Xóa bộ lọc')).toBeNull();
  });

  it('actor menu: Tất cả, the Admin group, a rule, the CLI and the system; search clears with ✕', async () => {
    open();
    await waitFor(() => expect(rows()).toHaveLength(50));
    fireEvent.click(screen.getByRole('button', { name: /^Người làm/ }));
    const menu = await screen.findByRole('listbox', { name: 'Người làm' });
    await waitFor(() =>
      expect(within(menu).getByRole('option', { name: 'Trâm' })).toBeDefined(),
    );
    const kinds = [...menu.querySelectorAll('[role=option], div')]
      .filter((el) => !el.querySelector('[role=option], input'))
      .map((el) =>
        el.getAttribute('role') === 'option'
          ? el.textContent
          : el.textContent || '—',
      );
    expect(kinds).toEqual([
      'Tất cả',
      'Admin',
      'Hiếu',
      'Trâm',
      '—',
      'Người vận hành (CLI)',
      'Tự động',
    ]);
    const box = within(menu).getByRole('textbox', { name: 'Tìm người làm' });
    fireEvent.change(box, { target: { value: 'zz' } });
    expect(menu.textContent).toContain('Không có người làm nào khớp “zz”');
    fireEvent.click(within(menu).getByRole('button', { name: 'Xóa tìm kiếm' }));
    expect((box as HTMLInputElement).value).toBe('');
  });

  it('AC4: "Xóa tin" also finds the lock that deleted the message', async () => {
    const router = open();
    await waitFor(() => expect(rows()).toHaveLength(50));
    fireEvent.click(screen.getByRole('button', { name: /^Hành động/ }));
    fireEvent.click(screen.getByRole('menuitemcheckbox', { name: 'Xóa tin' }));
    await waitFor(() =>
      expect(query(router)).toEqual({ action: 'MESSAGE_DELETE' }),
    );
    await waitFor(() =>
      expect(
        rows().some((r) =>
          r.textContent?.includes('Khóa tài khoản 7 ngày, xóa tin'),
        ),
      ).toBe(true),
    );
    expect(
      rows().every((r) => /Xóa tin|xóa tin/.test(r.textContent ?? '')),
    ).toBe(true);
  });

  it('date menu: an end before the start is refused; a range is one step with from and to', async () => {
    const router = open('/audit-logs?range=7d');
    await waitFor(() => expect(rows().length).toBeGreaterThan(0));
    fireEvent.click(screen.getByRole('button', { name: /^Thời gian/ }));
    fireEvent.click(screen.getByRole('option', { name: 'Chọn khoảng ngày…' }));
    const from = screen.getByLabelText('Từ ngày');
    const to = screen.getByLabelText('Đến ngày');
    fireEvent.change(from, { target: { value: '30/09/2026' } });
    fireEvent.change(to, { target: { value: '01/09/2026' } });
    expect(screen.getByRole('alert').textContent).toBe(
      'Ngày kết thúc phải sau ngày bắt đầu.',
    );
    const apply = screen.getByRole('button', { name: 'Áp dụng' });
    expect(apply.hasAttribute('disabled')).toBe(true);

    fireEvent.change(from, { target: { value: '01/09/2026' } });
    fireEvent.change(to, { target: { value: '30/09/2026' } });
    fireEvent.click(apply);
    await waitFor(() =>
      expect(query(router)).toEqual({ from: '2026-09-01', to: '2026-09-30' }),
    );
    expect(screen.getByRole('button', { name: /^Thời gian/ }).textContent).toBe(
      'Thời gian: 01/09 – 30/09/2026',
    );
    await waitFor(() => expect(rows()).toHaveLength(5));
    expect(
      rows().some((r) => r.textContent?.includes('Tài khoản đã bị xóa')),
    ).toBe(true);
  });

  it('filter-empty: no row for the system in thế giới A; "Xóa bộ lọc" brings them back', async () => {
    open('/audit-logs?actor=system');
    await screen.findByText('Không có mục nhật ký nào khớp bộ lọc.');
    fireEvent.click(
      within(table()).getByRole('button', { name: 'Xóa bộ lọc' }),
    );
    await waitFor(() => expect(rows()).toHaveLength(50));
  });

  it('error: "Không tải được nhật ký." and Thử lại', async () => {
    fake.failing = true;
    open();
    await screen.findByText('Không tải được nhật ký.');
    fake.failing = false;
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    await waitFor(() => expect(rows()).toHaveLength(50));
  });
});

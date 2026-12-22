import type { AdminOverview } from '@nezfocus/shared';
import { QueryClientProvider } from '@tanstack/react-query';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { createQueryClient } from '../../app/queryClient';
import { adminOverview } from '../../data/repositories';
import {
  earlyDays,
  worldOverview,
} from '../../domain/overview/overviewFixture';
import { OverviewPage } from './OverviewPage';

vi.mock('../../data/repositories', () => ({
  adminOverview: { overview: vi.fn() },
  serverClockOffset: () => 0,
}));

const repo = vi.mocked(adminOverview);

function Where() {
  const location = useLocation();
  return <p data-testid="where">{location.pathname + location.search}</p>;
}

function open(path = '/') {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: (
          <>
            <OverviewPage />
            <Where />
          </>
        ),
      },
      { path: '/reports', element: <Where /> },
      { path: '/users', element: <Where /> },
    ],
    { initialEntries: [path] },
  );
  const client = createQueryClient();
  client.setDefaultOptions({ queries: { retry: false } });
  const invalidate = vi.spyOn(client, 'invalidateQueries');
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { router, invalidate };
}

const deferred = <T,>() => {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

const strip = () => document.querySelector('dl')!;
const cell = (label: string) =>
  within(strip())
    .getByText(label, { selector: 'dt' })
    .closest('div') as HTMLElement;
const chart = (name: RegExp) => screen.getByRole('img', { name });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-10-19T15:15:00Z')); // 22:15 in Vietnam
  repo.overview.mockImplementation(async (range) => worldOverview(range));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe('S-ADM-OVR-01 Tổng quan', () => {
  it('default: 30 days, the four cells, the update time and the KPI of thế giới A', async () => {
    open();

    expect(await screen.findByText('Cập nhật lúc 22:10')).toBeTruthy();
    expect(repo.overview).toHaveBeenCalledWith('30d');
    expect(
      screen
        .getByRole('radio', { name: '30 ngày' })
        .getAttribute('aria-checked'),
    ).toBe('true');
    expect(cell('Người dùng mới').textContent).toMatch(
      /^Người dùng mới3hôm nay16 trong 30 ngày$/,
    );
    expect(cell('Người hoạt động').textContent).toContain('386trong 30 ngày');
    // Phút học: hours on the card, minutes on its second line (W3 Q3).
    expect(cell('Phút học').textContent).toContain(
      '1.569giờ94.160 phút trong 30 ngày',
    );
    expect(cell('Cần admin xử lý').textContent).toContain(
      '912 đang chờ tất cả',
    );
    expect(
      screen.getByText(
        'Tính trên 16 người dùng tạo từ 20/09/2026 đến 19/10/2026.',
      ),
    ).toBeTruthy();
    const kpi = screen.getByRole('table', { name: 'Chỉ số mục tiêu' });
    const row = (name: string) =>
      within(kpi).getByRole('rowheader', { name }).closest('tr')!;
    expect(row('Hoàn tất tài khoản trong 24 giờ').textContent).toContain(
      '89%16 / 18 tài khoản≥ 70%Đạt',
    );
    expect(row('Chuỗi từ 3 ngày').textContent).toContain(
      '19%3 / 16 người≥ 20%Chưa đạt',
    );
    expect(row('Phút học mỗi tuần / người hoạt động').textContent).toContain(
      '142phút16 người hoạt động≥ 120 phútĐạt',
    );
    // "Theo dõi" has no verdict.
    expect(row('Việc xong trước hạn').textContent).toMatch(
      /^Việc xong trước hạn64%7 \/ 11 việcTheo dõi$/,
    );
  });

  it('the two linked cells open the queue and the user list; the others are not links', async () => {
    const { router } = open();
    await screen.findByText('Cập nhật lúc 22:10');

    expect(within(strip()).getAllByRole('link')).toHaveLength(2);
    fireEvent.click(
      screen.getByRole('link', {
        name: 'Cần admin xử lý: 9. 12 đang chờ tất cả. Mở hàng đợi.',
      }),
    );
    expect(router.state.location.pathname).toBe('/reports');
    await router.navigate('/');
    fireEvent.click(
      await screen.findByRole('link', { name: /^Người dùng mới: 3 hôm nay\./ }),
    );
    expect(router.state.location.pathname).toBe('/users');
  });

  it('AC5: 90 days asks again, shows 13 weeks on every chart, and the KPI stays the same', async () => {
    open();
    await screen.findByText('Cập nhật lúc 22:10');
    const kpiBefore = screen.getByRole('table', {
      name: 'Chỉ số mục tiêu',
    }).textContent;

    fireEvent.click(screen.getByRole('radio', { name: '90 ngày' }));

    expect(await screen.findByText('Người hoạt động mỗi tuần')).toBeTruthy();
    expect(repo.overview).toHaveBeenLastCalledWith('90d');
    expect(screen.getByTestId('where').textContent).toContain('/?range=90d');
    expect(cell('Người dùng mới').textContent).toContain('31 trong 90 ngày');
    expect(cell('Phút học').textContent).toContain(
      '3.782giờ226.930 phút trong 90 ngày',
    );
    expect(screen.getAllByText('22/07 – 19/10/2026')).toHaveLength(2);
    for (const name of [
      /^Người hoạt động mỗi tuần/,
      /^Người dùng mới mỗi tuần/,
      /^Phút học mỗi tuần/,
    ]) {
      // One hover zone per column.
      expect(chart(name).querySelectorAll('rect')).toHaveLength(13);
    }
    expect(
      screen.getByRole('table', { name: 'Chỉ số mục tiêu' }).textContent,
    ).toBe(kpiBefore);
  });

  it('90 days as a table: one row per week, so the first column is "Tuần"', async () => {
    open('/?range=90d');
    await screen.findByText('Người hoạt động mỗi tuần');
    const [users, minutes] = screen.getAllByRole('button', {
      name: 'Xem dạng bảng',
    });

    fireEvent.click(users!);
    fireEvent.click(minutes!);

    for (const name of [/^Người dùng mỗi tuần/, /^Phút học mỗi tuần/]) {
      const header = within(screen.getByRole('table', { name })).getAllByRole(
        'columnheader',
      )[0]!;
      expect(header.textContent).toBe('Tuần');
    }
  });

  it('7 days labels every day; a wrong range in the URL is the default 30 days', async () => {
    open('/?range=7d');
    await screen.findByText('Cập nhật lúc 22:10');
    expect(cell('Người hoạt động').textContent).toContain('214trong 7 ngày');
    const axis = [
      ...chart(/^Người dùng mới mỗi ngày/).querySelectorAll('text'),
    ].map((t) => t.textContent);
    expect(axis).toEqual(expect.arrayContaining(['13/10', '16/10', '19/10']));
    cleanup();

    open('/?range=1y');
    await screen.findByText('Cập nhật lúc 22:10');
    expect(repo.overview).toHaveBeenLastCalledWith('30d');
    expect(
      screen
        .getByRole('radio', { name: '30 ngày' })
        .getAttribute('aria-checked'),
    ).toBe('true');
  });

  it('the scale follows the largest value; the axis is in hours, the tooltip in minutes', async () => {
    open();
    await screen.findByText('Cập nhật lúc 22:10');
    const ticks = (name: RegExp) =>
      [...chart(name).querySelectorAll('text')].map((t) => t.textContent);

    expect(ticks(/^Người hoạt động mỗi ngày/)).toEqual(
      expect.arrayContaining(['0', '50', '100', '150', '129']),
    );
    expect(ticks(/^Phút học mỗi ngày/)).toEqual(
      expect.arrayContaining(['0', '25', '50', '75', '20/09', '18/10']),
    );
    expect(chart(/^Người hoạt động mỗi ngày/).getAttribute('aria-label')).toBe(
      'Người hoạt động mỗi ngày từ 20/09 tới 19/10/2026: thấp nhất 79, cao nhất 138, hôm nay 129',
    );

    // `chart-hover` on 18/10.
    const minutes = chart(/^Phút học mỗi ngày/);
    fireEvent.mouseEnter(minutes.querySelectorAll('rect')[28]!);
    const tip = minutes.querySelector('[aria-hidden="true"]:not(svg)')!;
    expect(tip.textContent).toContain(
      'Chủ Nhật 18/10/2026Học nhóm2.940phútHọc một mình1.560phútTổng4.500phút',
    );
    // Every other column fades.
    expect(minutes.querySelectorAll('svg g[class]').length).toBeGreaterThan(20);
  });

  it('a 0 day has no column (not a 0-high mark)', async () => {
    open();
    await screen.findByText('Cập nhật lúc 22:10');
    // New users: 10 days of the 30 have someone (20/09, 22/09, 12/10 – 19/10).
    expect(
      chart(/^Người dùng mới mỗi ngày/).querySelectorAll('path').length,
    ).toBe(10);
  });

  it('"Xem dạng bảng" puts a table in place of the plot, newest first, 0 as "–"', async () => {
    open();
    await screen.findByText('Cập nhật lúc 22:10');
    const [users, minutes] = screen.getAllByRole('button', {
      name: 'Xem dạng bảng',
    });

    fireEvent.click(users!);

    expect(users!.getAttribute('aria-pressed')).toBe('true');
    expect(users!.textContent).toContain('Xem biểu đồ');
    const table = screen.getByRole('table', {
      name: 'Người dùng mỗi ngày, 20/09 – 19/10/2026',
    });
    const rows = within(table).getAllByRole('row');
    expect(rows[0]!.textContent).toContain('NgàyNgười hoạt độngNgười dùng mới');
    expect(rows[1]!.textContent).toContain('19/10/2026 (tới 22:10)1293');
    expect(rows[2]!.textContent).toContain('18/10/20261382');
    expect(rows[10]!.textContent).toContain('10/10/202696–');
    expect(screen.queryByRole('img', { name: /^Người hoạt động/ })).toBeNull();
    // The other block keeps its chart.
    expect(chart(/^Phút học/)).toBeTruthy();

    fireEvent.click(minutes!);
    const m = screen.getByRole('table', {
      name: 'Phút học mỗi ngày, 20/09 – 19/10/2026',
    });
    expect(within(m).getAllByRole('row')[2]!.textContent).toContain(
      '18/10/20262.9401.5604.500',
    );
  });

  it('`refreshing` keeps the numbers, then shows the new ones and reloads the badge', async () => {
    const { invalidate } = open();
    await screen.findByText('Cập nhật lúc 22:10');
    const next = deferred<AdminOverview>();
    repo.overview.mockReturnValueOnce(next.promise);

    fireEvent.click(screen.getByRole('button', { name: 'Làm mới' }));

    expect(await screen.findByText('Đang làm mới…')).toBeTruthy();
    expect(cell('Người hoạt động').textContent).toContain('386');
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: ['admin', 'reports', 'counts'],
    });
    next.resolve({
      ...worldOverview('30d'),
      computed_at: '2026-10-19T15:14:00.000Z',
      cards: { ...worldOverview('30d').cards, active_users: 390 },
    });
    expect(await screen.findByText('Cập nhật lúc 22:14')).toBeTruthy();
    expect(cell('Người hoạt động').textContent).toContain('390');
  });

  it('`refresh-error` keeps the numbers and says when they are from', async () => {
    open();
    await screen.findByText('Cập nhật lúc 22:10');
    repo.overview.mockRejectedValueOnce(new Error('offline'));

    fireEvent.click(screen.getByRole('button', { name: 'Làm mới' }));

    expect((await screen.findByRole('alert')).textContent).toContain(
      'Không làm mới được. Số liệu lúc 22:10.',
    );
    expect(cell('Người hoạt động').textContent).toContain('386');
    expect(
      screen.getByRole('button', { name: 'Làm mới' }) as HTMLButtonElement,
    ).toHaveProperty('disabled', false);
  });

  it('a page left open into the next day dates its numbers', async () => {
    vi.setSystemTime(new Date('2026-10-19T17:05:00Z')); // 00:05 on 20/10
    open();
    expect(
      await screen.findByText('Cập nhật 19/10/2026 lúc 22:10'),
    ).toBeTruthy();
  });

  it('`loading`: labels, titles and ranges, no update time, no "Làm mới", no "Xem dạng bảng"', async () => {
    const first = deferred<AdminOverview>();
    repo.overview.mockReturnValueOnce(first.promise);
    open();

    expect(await screen.findByText('Người dùng mới')).toBeTruthy();
    expect(screen.getAllByText('20/09 – 19/10/2026')).toHaveLength(2);
    expect(screen.getByText('Chỉ số mục tiêu')).toBeTruthy();
    expect(screen.queryByText(/Cập nhật/)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Làm mới' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Xem dạng bảng' })).toBeNull();
    expect(
      screen.getByRole('radiogroup', { name: 'Khoảng thời gian' }),
    ).toBeTruthy();
    first.resolve(worldOverview('30d'));
    expect(await screen.findByText('Cập nhật lúc 22:10')).toBeTruthy();
  });

  it('`error`: one block under the title, no range picker; "Thử lại" asks again', async () => {
    repo.overview.mockRejectedValueOnce(new Error('down'));
    open();

    expect(
      await screen.findByText('Không tải được số liệu tổng quan.'),
    ).toBeTruthy();
    expect(screen.queryByRole('radiogroup')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    expect(await screen.findByText('Cập nhật lúc 22:10')).toBeTruthy();
  });

  it('`early-days`: days without data are 0, D7 is "Chưa đủ dữ liệu" with its target and no verdict', async () => {
    repo.overview.mockImplementation(async (range) => earlyDays(range));
    open();
    await screen.findByText('Cập nhật lúc 22:10');

    const d7 = screen
      .getByRole('rowheader', { name: 'Quay lại ngày thứ 7' })
      .closest('tr')!;
    expect(d7.textContent).toMatch(/^Quay lại ngày thứ 7Chưa đủ dữ liệu≥ 25%$/);
    expect(
      chart(/^Người hoạt động mỗi ngày/).getAttribute('aria-label'),
    ).toMatch(/thấp nhất 0, cao nhất 138, hôm nay 129$/);
  });
});

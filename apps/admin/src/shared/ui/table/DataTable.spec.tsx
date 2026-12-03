import { fireEvent, render, screen, within } from '@testing-library/react';
import { SearchX } from 'lucide-react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { NumberCell } from './cells';
import { DataTable, type Column, type TableState } from './DataTable';
import { Pagination } from './Pagination';

type Row = { id: string; name: string; reports: number };

const COLUMNS: Column<Row>[] = [
  { key: 'name', header: 'Người dùng', cell: (r) => r.name },
  {
    key: 'reports',
    header: 'Bị báo cáo',
    cell: (r) => <NumberCell value={r.reports} />,
    sortable: true,
    align: 'end',
  },
];
const ROWS: Row[] = [
  { id: '1', name: 'khanh.le', reports: 3 },
  { id: '2', name: 'an.nguyen', reports: 0 },
];

function show(ui: React.ReactElement) {
  const router = createMemoryRouter([{ path: '*', element: ui }]);
  return render(<RouterProvider router={router} />);
}

function table(
  props: Partial<React.ComponentProps<typeof DataTable<Row>>> & {
    state?: TableState;
  },
) {
  return (
    <DataTable<Row>
      caption="Danh sách người dùng"
      columns={COLUMNS}
      rows={ROWS}
      rowKey={(r) => r.id}
      {...props}
    />
  );
}

describe('DataTable (C-43)', () => {
  it('sortable headers are buttons with aria-sort, and the change is announced', () => {
    const onSort = vi.fn();
    const { rerender } = show(table({ sort: 'reports', dir: 'desc', onSort }));
    const header = screen.getByRole('columnheader', { name: /Bị báo cáo/ });
    expect(header.getAttribute('aria-sort')).toBe('descending');
    expect(
      screen
        .getByRole('columnheader', { name: 'Người dùng' })
        .getAttribute('aria-sort'),
    ).toBeNull();

    fireEvent.click(within(header).getByRole('button'));
    expect(onSort).toHaveBeenCalledWith('reports');
    expect(screen.getByText('Đã xếp theo Bị báo cáo, tăng dần')).toBeTruthy();
    rerender(<></>);
  });

  it('a row with a link opens its detail page; the selected row is marked current', () => {
    show(table({ rowHref: (r) => `/nguoi-dung/${r.id}`, selectedKey: '2' }));
    expect(
      screen.getByRole('link', { name: 'khanh.le' }).getAttribute('href'),
    ).toBe('/nguoi-dung/1');
    const rows = screen.getAllByRole('row');
    expect(rows[2]!.getAttribute('aria-current')).toBe('true');
  });

  it('0 reads as "không có" instead of a dash', () => {
    show(table({}));
    expect(screen.getByLabelText('không có')).toBeTruthy();
  });

  it('loading: 8 skeleton rows, the table busy', () => {
    show(table({ state: 'loading' }));
    expect(screen.getByRole('table').getAttribute('aria-busy')).toBe('true');
    expect(screen.queryByText('khanh.le')).toBeNull();
    expect(document.querySelectorAll('tbody tr[aria-hidden]')).toHaveLength(8);
  });

  it('empty offers its own text button ("Xóa tìm kiếm")', () => {
    const onClick = vi.fn();
    show(
      table({
        state: 'empty',
        rows: [],
        empty: {
          icon: SearchX,
          text: 'Không có người dùng nào khớp “zz”',
          action: { label: 'Xóa tìm kiếm', onClick },
        },
      }),
    );
    expect(screen.getByRole('status').textContent).toContain(
      'Không có người dùng nào khớp “zz”',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Xóa tìm kiếm' }));
    expect(onClick).toHaveBeenCalled();
  });

  it('error offers "Thử lại"', () => {
    const onRetry = vi.fn();
    show(table({ state: 'error', onRetry }));
    expect(screen.getByText('Không tải được danh sách.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('detail rows open in place with an expand button', () => {
    show(table({ detail: (r) => `Chi tiết ${r.name}` }));
    const [first] = screen.getAllByRole('button', { name: 'Xem chi tiết' });
    fireEvent.click(first!);
    expect(screen.getByText('Chi tiết khanh.le')).toBeTruthy();
    expect(
      screen
        .getByRole('button', { name: 'Thu gọn' })
        .getAttribute('aria-expanded'),
    ).toBe('true');
  });
});

describe('Pagination (C-44)', () => {
  it('"Hiện [50] trong số 1.284 người dùng", the current page marked, the ends disabled', () => {
    const onPage = vi.fn();
    show(
      <Pagination
        page={1}
        pageSize={50}
        total={1284}
        noun="người dùng"
        onPage={onPage}
        onPageSize={() => {}}
      />,
    );
    expect(screen.getByText('trong số 1.284 người dùng')).toBeTruthy();
    expect(
      screen
        .getByRole('button', { name: 'Trang 1, trang hiện tại' })
        .getAttribute('aria-current'),
    ).toBe('page');
    expect(
      (screen.getByRole('button', { name: 'Trang trước' }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Trang 26' }));
    expect(onPage).toHaveBeenCalledWith(26);
    fireEvent.click(screen.getByRole('button', { name: 'Trang sau' }));
    expect(onPage).toHaveBeenCalledWith(2);
  });

  it('changes the page size from its menu', () => {
    const onPageSize = vi.fn();
    show(
      <Pagination
        page={1}
        pageSize={50}
        total={300}
        noun="việc"
        onPage={() => {}}
        onPageSize={onPageSize}
      />,
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Số mục mỗi trang: 50' }),
    );
    fireEvent.click(screen.getByRole('option', { name: '100' }));
    expect(onPageSize).toHaveBeenCalledWith(100);
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('draws nothing when there is nothing to show', () => {
    const { container } = show(
      <Pagination
        page={1}
        pageSize={25}
        total={0}
        noun="server"
        onPage={() => {}}
        onPageSize={() => {}}
      />,
    );
    expect(container.textContent).toBe('');
  });
});

import type { SortDir } from '@nezfocus/shared';
import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  ChevronsUpDown,
  OctagonX,
  RefreshCw,
  type LucideIcon,
} from 'lucide-react';
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Button } from '../Button';
import styles from './DataTable.module.css';

export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  width?: number | string; // a string for a CSS variable that changes at 1024
  align?: 'start' | 'end'; // numbers right-aligned
  sortable?: boolean;
  // C-43 `Table · narrow`: hidden at 1024–1279 (each page marks its columns).
  hideNarrow?: boolean;
};

export type TableState = 'ready' | 'loading' | 'empty' | 'error';

type Props<T> = {
  caption: string; // read by screen readers only, e.g. "Danh sách người dùng"
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  state?: TableState;
  // Rows open their detail page (C-43 › Hàng mở chi tiết): the whole row is the link.
  rowHref?: (row: T) => string;
  // Passed with the row's link (W1: the queue for CasePager and the URL to go back to).
  rowState?: (row: T) => unknown;
  selectedKey?: string;
  // Nhật ký (W3 Q11): rows are not links; they open a detail block in place.
  detail?: (row: T) => ReactNode;
  // Nhật ký `entry`: this row comes open, marked and scrolled to once it is on the page.
  openKey?: string;
  sort?: string;
  dir?: SortDir;
  onSort?: (column: string) => void;
  // `action`: a text button, "Xóa bộ lọc" or "Xóa tìm kiếm" (C-43 `Table · empty`).
  empty?: {
    icon: LucideIcon;
    text: string;
    action?: { label: string; onClick: () => void };
  };
  onRetry?: () => void;
  errorText?: string; // `Table · error`, e.g. "Không tải được nhật ký."
};

const SKELETON_ROWS = 8;
const DIR_WORD: Record<SortDir, string> = {
  desc: 'giảm dần',
  asc: 'tăng dần',
};

// C-43 DataTable: on surface-1, no card, no vertical rules; head 40, rows 48.
export function DataTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  state = 'ready',
  rowHref,
  rowState,
  selectedKey,
  detail,
  openKey,
  sort,
  dir,
  onSort,
  empty,
  onRetry,
  errorText = 'Không tải được danh sách.',
}: Props<T>) {
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const [opened, setOpened] = useState<string>();
  const marked = useRef<HTMLTableRowElement>(null);
  const shownKey =
    openKey && state === 'ready' && rows.some((r) => rowKey(r) === openKey)
      ? openKey
      : undefined;
  if (shownKey && shownKey !== opened) {
    setOpened(shownKey);
    setOpen((now) => new Set(now).add(shownKey));
  }
  useEffect(() => {
    if (opened) marked.current?.scrollIntoView?.({ block: 'center' });
  }, [opened]);
  const selected = selectedKey ?? shownKey;
  const [announcement, setAnnouncement] = useState('');
  const span = columns.length + (detail ? 1 : 0);

  const toggle = (key: string) =>
    setOpen((now) => {
      const next = new Set(now);
      if (!next.delete(key)) next.add(key);
      return next;
    });

  const sortBy = (column: Column<T>) => {
    if (!onSort) return;
    const nextDir: SortDir =
      sort === column.key && dir === 'desc' ? 'asc' : 'desc';
    setAnnouncement(`Đã xếp theo ${column.header}, ${DIR_WORD[nextDir]}`);
    onSort(column.key);
  };

  const colClass = (column: Column<T>) =>
    [
      column.align === 'end' && styles.end,
      column.hideNarrow && styles.hideNarrow,
    ]
      .filter(Boolean)
      .join(' ');

  return (
    <div className={styles.wrap}>
      <table
        className={styles.table}
        aria-busy={state === 'loading' || undefined}
      >
        <caption className={styles.srOnly}>{caption}</caption>
        <colgroup>
          {detail && <col style={{ width: 32 }} />}
          {columns.map((column) => (
            <col
              key={column.key}
              className={column.hideNarrow ? styles.hideNarrow : undefined}
              style={{ width: column.width }}
            />
          ))}
        </colgroup>
        <thead>
          <tr>
            {detail && (
              <th scope="col" className={styles.head}>
                <span className={styles.srOnly}>Mở rộng</span>
              </th>
            )}
            {columns.map((column) => {
              const sorted = sort === column.key;
              const ariaSort =
                sorted && dir
                  ? dir === 'desc'
                    ? 'descending'
                    : 'ascending'
                  : undefined;
              const Arrow = !sorted
                ? ChevronsUpDown
                : dir === 'asc'
                  ? ArrowUp
                  : ArrowDown;
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={column.sortable ? ariaSort : undefined}
                  className={`${styles.head} ${colClass(column)}`}
                >
                  {column.sortable && onSort ? (
                    <button
                      type="button"
                      className={`${styles.sortButton} ${sorted ? styles.sorted : ''}`}
                      onClick={() => sortBy(column)}
                    >
                      {column.header}
                      <Arrow
                        size={14}
                        aria-hidden
                        className={styles.sortIcon}
                      />
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {state === 'loading' &&
            Array.from({ length: SKELETON_ROWS }, (_, i) => (
              <tr key={i} className={styles.row} aria-hidden>
                {detail && <td className={styles.cell} />}
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`${styles.cell} ${colClass(column)}`}
                  >
                    <span className={styles.skeleton} />
                  </td>
                ))}
              </tr>
            ))}

          {(state === 'empty' || state === 'error') && (
            <tr>
              <td colSpan={span}>
                <div className={styles.message} role="status">
                  {state === 'error' ? (
                    <>
                      <OctagonX
                        size={24}
                        aria-hidden
                        className={styles.danger}
                      />
                      <span>{errorText}</span>
                      {onRetry && (
                        <Button variant="secondary" size="S" onClick={onRetry}>
                          <RefreshCw size={18} aria-hidden />
                          Thử lại
                        </Button>
                      )}
                    </>
                  ) : (
                    empty && (
                      <>
                        <empty.icon
                          size={24}
                          aria-hidden
                          className={styles.tertiary}
                        />
                        <span>{empty.text}</span>
                        {empty.action && (
                          <button
                            type="button"
                            className={styles.textButton}
                            onClick={empty.action.onClick}
                          >
                            {empty.action.label}
                          </button>
                        )}
                      </>
                    )
                  )}
                </div>
              </td>
            </tr>
          )}

          {state === 'ready' &&
            rows.map((row) => {
              const key = rowKey(row);
              const expanded = open.has(key);
              const href = rowHref?.(row);
              return (
                <Fragment key={key}>
                  <tr
                    ref={key === shownKey ? marked : undefined}
                    className={[
                      styles.row,
                      (href || detail) && styles.clickable,
                      key === selected && styles.selected,
                      expanded && styles.expanded,
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    aria-current={key === selected || undefined}
                    onClick={
                      detail
                        ? (e) => {
                            // Links inside the row keep their own click.
                            if (!(e.target as HTMLElement).closest('a, button'))
                              toggle(key);
                          }
                        : undefined
                    }
                  >
                    {detail && (
                      <td className={styles.cell}>
                        <button
                          type="button"
                          className={styles.expand}
                          aria-expanded={expanded}
                          aria-label={expanded ? 'Thu gọn' : 'Xem chi tiết'}
                          onClick={() => toggle(key)}
                        >
                          <ChevronRight size={16} aria-hidden />
                        </button>
                      </td>
                    )}
                    {columns.map((column, i) => (
                      <td
                        key={column.key}
                        className={`${styles.cell} ${colClass(column)}`}
                      >
                        {href && i === 0 ? (
                          <Link
                            to={href}
                            state={rowState?.(row)}
                            className={styles.rowLink}
                          >
                            {column.cell(row)}
                          </Link>
                        ) : (
                          column.cell(row)
                        )}
                      </td>
                    ))}
                  </tr>
                  {detail && expanded && (
                    <tr className={styles.detailRow}>
                      <td />
                      <td colSpan={columns.length}>
                        <div className={styles.detail}>{detail(row)}</div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
        </tbody>
      </table>
      <div className={styles.srOnly} aria-live="polite">
        {announcement}
      </div>
    </div>
  );
}

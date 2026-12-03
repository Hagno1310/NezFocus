import { ADMIN_PAGE_SIZES } from '@nezfocus/shared';
import { Check, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatCount } from '../../format/number';
import { pageItems } from '../../list/pageItems';
import menu from '../menu/Menu.module.css';
import { moveFocus, useMenu } from '../menu/useMenu';
import styles from './Pagination.module.css';

// C-44 Pagination: "Hiện [50 ▾] trong số 1.284 người dùng" + page buttons. Nothing to show:
// no bar at all.
export function Pagination({
  page,
  pageSize,
  total,
  noun,
  onPage,
  onPageSize,
}: {
  page: number;
  pageSize: number;
  total: number;
  noun: string; // "người dùng", "server", "việc", "mục nhật ký"
  onPage: (page: number) => void;
  onPageSize: (size: number) => void;
}) {
  const { open, setOpen, close, root, button } = useMenu();
  if (total <= 0) return null;
  const last = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className={styles.bar}>
      <div className={styles.summary}>
        <span>Hiện</span>
        <div className={menu.root} ref={root}>
          <button
            ref={button}
            type="button"
            className={styles.size}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-label={`Số mục mỗi trang: ${pageSize}`}
            onClick={() => setOpen(!open)}
          >
            {pageSize}
            <ChevronDown size={16} aria-hidden className={styles.chevron} />
          </button>
          {open && (
            <div
              role="listbox"
              aria-label="Số mục mỗi trang"
              className={`${menu.panel} ${styles.sizeMenu}`}
              onKeyDown={(e) => moveFocus(e, '[role=option]')}
            >
              {ADMIN_PAGE_SIZES.map((n) => (
                <button
                  key={n}
                  type="button"
                  role="option"
                  aria-selected={n === pageSize}
                  className={menu.item}
                  onClick={() => {
                    onPageSize(n);
                    close();
                  }}
                >
                  <span className={menu.itemLabel}>{n}</span>
                  {n === pageSize && (
                    <Check size={16} aria-hidden className={menu.check} />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
        <span>
          trong số {formatCount(total)} {noun}
        </span>
      </div>

      <nav aria-label="Phân trang" className={styles.pages}>
        <button
          type="button"
          className={styles.page}
          aria-label="Trang trước"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          <ChevronLeft size={16} aria-hidden />
        </button>
        {pageItems(Math.min(page, last), last).map((item, i) =>
          item === '…' ? (
            <span key={`gap-${i}`} className={styles.ellipsis} aria-hidden>
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={styles.page}
              aria-current={item === page ? 'page' : undefined}
              aria-label={
                item === page
                  ? `Trang ${item}, trang hiện tại`
                  : `Trang ${item}`
              }
              onClick={() => item !== page && onPage(item)}
            >
              {item}
            </button>
          ),
        )}
        <button
          type="button"
          className={styles.page}
          aria-label="Trang sau"
          disabled={page >= last}
          onClick={() => onPage(page + 1)}
        >
          <ChevronRight size={16} aria-hidden />
        </button>
      </nav>
    </div>
  );
}

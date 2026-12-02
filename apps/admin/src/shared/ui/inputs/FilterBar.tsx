import type { ReactNode } from 'react';
import { formatCount } from '../../format/number';
import styles from './inputs.module.css';

// C-45 FilterBar: search, segment and selects in one row (gap 16), then `ClearFilters` while a
// filter differs from the page's default. The found count is read politely (C-45 › Accessibility).
export function FilterBar({
  children,
  filtered = false,
  onClearFilters,
  found,
}: {
  children: ReactNode;
  filtered?: boolean;
  onClearFilters?: () => void;
  // Set once a search or filter result is in: "Tìm thấy 3 người dùng".
  found?: { count: number; noun: string } | null;
}) {
  return (
    <div className={styles.filterBar}>
      {children}
      {filtered && onClearFilters && (
        <button
          type="button"
          className={styles.clearFilters}
          onClick={onClearFilters}
        >
          Xóa bộ lọc
        </button>
      )}
      <span className={styles.live} aria-live="polite">
        {found ? `Tìm thấy ${formatCount(found.count)} ${found.noun}` : ''}
      </span>
    </div>
  );
}

import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { formatCount } from '../../format/number';
import styles from './StatStrip.module.css';

export type StatItem = {
  label: string;
  value: number | null; // null: `loading`
  unit?: string;
  sub?: string;
  // `StatCell · link`: the whole cell opens `to`; `action` ends what a screen reader hears.
  to?: string;
  action?: string;
};

// C-51 StatStrip: a `dl` of equal cells split by vertical rules; 0 reads "–" (Unbounded's 0 looks
// like O — DESIGN.md › Chỉ báo).
export function StatStrip({ items }: { items: StatItem[] }) {
  return (
    <dl
      className={styles.strip}
      style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}
    >
      {items.map((item) => (
        <div
          key={item.label}
          className={`${styles.cell} ${item.to ? styles.link : ''}`}
        >
          <dt className={styles.label}>
            {item.label}
            {item.to && <ChevronRight size={14} aria-hidden />}
          </dt>
          <dd className={styles.body}>
            {item.value === null ? (
              <>
                <span className={styles.skeletonValue} />
                <span className={styles.skeletonSub} />
              </>
            ) : (
              <>
                <span className={styles.valueRow}>
                  {item.value === 0 ? (
                    <span className={styles.zero}>–</span>
                  ) : (
                    <span className={styles.value}>
                      {formatCount(item.value)}
                    </span>
                  )}
                  {item.unit && (
                    <span className={styles.unit}>{item.unit}</span>
                  )}
                </span>
                {item.sub && <span className={styles.sub}>{item.sub}</span>}
              </>
            )}
            {item.to && (
              <Link
                to={item.to}
                className={styles.cover}
                aria-label={linkLabel(item)}
              />
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

// "Cần admin xử lý: 9. 12 đang chờ tất cả. Mở hàng đợi." (C-51 › Accessibility)
const linkLabel = (item: StatItem) =>
  [
    `${item.label}: ${item.value === null ? '' : formatCount(item.value)}${item.unit ? ` ${item.unit}` : ''}.`,
    item.sub && `${item.sub}.`,
    item.action && `${item.action}.`,
  ]
    .filter(Boolean)
    .join(' ');

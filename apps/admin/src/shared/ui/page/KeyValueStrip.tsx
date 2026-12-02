import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import styles from './KeyValueStrip.module.css';

export type KeyValueItem = {
  label: string;
  value: ReactNode;
  sub?: ReactNode; // optional side line, e.g. "lúc 20:07"
  kind?: 'text' | 'number';
  icon?: LucideIcon;
  // C-47: some side lines go at 1024 (each page marks which).
  dropSubNarrow?: boolean;
  hideNarrow?: boolean;
};

// C-47 KeyValueStrip: one fact per cell, label above, value below, ruled above and below. Up to
// 5 cells share the width equally; from 6 cells each is as wide as its text, spread evenly.
export function KeyValueStrip({ items }: { items: KeyValueItem[] }) {
  return (
    <dl className={`${styles.strip} ${items.length >= 6 ? styles.spread : ''}`}>
      {items.map((item) => (
        <div
          key={item.label}
          className={`${styles.item} ${item.hideNarrow ? styles.hideNarrow : ''}`}
        >
          <dt className={styles.label}>{item.label}</dt>
          <dd className={styles.valueRow}>
            {item.icon && (
              <item.icon size={16} aria-hidden className={styles.icon} />
            )}
            <span
              className={item.kind === 'number' ? styles.number : styles.value}
            >
              {item.value}
            </span>
          </dd>
          {item.sub && (
            <dd
              className={`${styles.sub} ${item.dropSubNarrow ? styles.hideNarrow : ''}`}
            >
              {item.sub}
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}

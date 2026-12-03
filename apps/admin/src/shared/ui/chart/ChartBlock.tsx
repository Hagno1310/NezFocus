import { useId, type ReactNode } from 'react';
import styles from './chart.module.css';

// C-52 ChartBlock: title-2 + the days it covers, "Xem dạng bảng" ⇄ "Xem biểu đồ" on the right;
// no card. `onToggle` absent: no button (W3 `loading`, #34 C17).
export function ChartBlock({
  title,
  range,
  table = false,
  onToggle,
  children,
}: {
  title: string;
  range: string;
  table?: boolean;
  onToggle?: () => void;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section className={styles.block} aria-labelledby={id}>
      <div className={styles.head}>
        <h2 id={id} className={styles.title}>
          {title}
        </h2>
        <span className={styles.range}>{range}</span>
        {onToggle && (
          <button
            type="button"
            className={styles.toggle}
            aria-pressed={table}
            onClick={onToggle}
          >
            {table ? 'Xem biểu đồ' : 'Xem dạng bảng'}
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

// The name of a small chart (C-52).
export function MiniTitle({ children }: { children: ReactNode }) {
  return <p className={styles.miniTitle}>{children}</p>;
}

// The legend of a stack, the axis unit first, straight above the tick labels (edge case W3).
export function Legend({
  unit,
  items,
}: {
  unit: string;
  items: { label: string; swatch: 'solid' | 'hollow' }[];
}) {
  return (
    <div className={styles.legend}>
      <span className={styles.legendUnit}>{unit}</span>
      {items.map((item) => (
        <span key={item.label} className={styles.legendItem}>
          <span
            className={
              item.swatch === 'solid' ? styles.swatchSolid : styles.swatchHollow
            }
          />
          {item.label}
        </span>
      ))}
    </div>
  );
}

// `loading`: the plot is one still surface-2 block of the same height.
export function PlotSkeleton({ height }: { height: number }) {
  return <div className={styles.plotSkeleton} style={{ height }} />;
}

import { ChevronRight, CircleCheck, Info, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { Link } from 'react-router';
import styles from './DecisionPanel.module.css';

export type ReceiptFact = { label: string; value?: ReactNode; mono?: boolean };

// C-50 Receipt: replaces the choices in place, no toast. The sentence names the admin who acted
// (W1 Q8); the facts are always the same rows as C-56 HistoryItem, "–" when a row has no value.
export type ReceiptProps = {
  sentence: string; // "Hiếu đã khóa khanh.le 7 ngày và xóa tin"
  byOther?: boolean; // `Receipt · by-other`, e.g. a `40901` conflict
  facts: ReceiptFact[];
  line?: string; // "Việc đã được xử lý trước khi bạn xác nhận."
  logHref?: string;
  // "Sang việc #58" (primary) / "Về hàng đợi" / "Hành động khác" (secondary); takes the focus.
  next?: ReactNode;
};

export function Receipt({
  sentence,
  byOther = false,
  facts,
  line,
  logHref,
  next,
  takeFocus = true,
}: ReceiptProps & { takeFocus?: boolean }) {
  const after = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (takeFocus)
      after.current?.querySelector<HTMLElement>('a, button')?.focus();
  }, [takeFocus]);

  return (
    <div className={styles.receipt}>
      <div className={styles.receiptBox}>
        <p className={styles.receiptHead}>
          <CircleCheck
            size={18}
            aria-hidden
            className={byOther ? styles.byOther : styles.done}
          />
          {sentence}
        </p>
        <dl className={styles.facts}>
          {facts.map((fact) => (
            <div key={fact.label} className={styles.fact}>
              <dt>{fact.label}</dt>
              <dd className={fact.mono ? styles.mono : undefined}>
                {fact.value ?? <span className={styles.none}>–</span>}
              </dd>
            </div>
          ))}
        </dl>
        {line && <p className={styles.receiptLine}>{line}</p>}
        {logHref && (
          <Link to={logHref} className={styles.logLink}>
            Xem trong Nhật ký
            <ChevronRight size={14} aria-hidden />
          </Link>
        )}
      </div>
      {next && <div ref={after}>{next}</div>}
    </div>
  );
}

// C-50 `DP info` / `already-suspended`: icon 16 + a `label` line in `text-secondary`; `warning`
// tints the icon (W1 `replace-permanent`: `triangle-alert`).
export function DecisionInfo({
  icon: Icon = Info,
  tone,
  children,
}: {
  icon?: LucideIcon;
  tone?: 'warning';
  children: ReactNode;
}) {
  return (
    <p className={styles.info}>
      <Icon
        size={16}
        aria-hidden
        className={tone === 'warning' ? styles.warning : undefined}
      />
      <span>{children}</span>
    </p>
  );
}

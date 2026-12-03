import { Logo } from './Logo';
import styles from './Brand.module.css';

// The brand block: N `primary` + "NezFocus" `headline` 700 + "Quản trị" (C-42 sidebar, N 20;
// spec W4 › Logo on sign-in and boot-error, N 28).
export function Brand({
  logoSize,
  className,
}: {
  logoSize: number;
  className?: string;
}) {
  return (
    <div className={[styles.brand, className].filter(Boolean).join(' ')}>
      <span className={styles.mark}>
        <Logo size={logoSize} />
      </span>
      <span className={styles.text}>
        <span className={styles.name}>NezFocus</span>
        <span className={styles.sub}>Quản trị</span>
      </span>
    </div>
  );
}

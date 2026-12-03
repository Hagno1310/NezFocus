import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import styles from './FormMessage.module.css';

// C-14 FormMessage as drawn in W4: icon 18 + `label` 500. `danger` for errors; neutral for a
// session-end reason, a wait, or a hint.
export function FormMessage({
  icon: Icon,
  tone = 'neutral',
  children,
}: {
  icon: LucideIcon;
  tone?: 'neutral' | 'danger';
  children: ReactNode;
}) {
  return (
    <div
      className={`${styles.message} ${styles[tone]}`}
      role={tone === 'danger' ? 'alert' : 'status'}
    >
      <Icon className={styles.icon} size={18} aria-hidden />
      <span>{children}</span>
    </div>
  );
}

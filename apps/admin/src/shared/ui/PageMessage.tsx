import type { LucideIcon } from 'lucide-react';
import { Button } from './Button';
import styles from './PageMessage.module.css';

// The web's "nothing to show here" block (W2 `not-found`, spec W4 S-ADM-APP-01): icon 24
// `text-tertiary`, title `body` 600, one `secondary` button 40.
export function PageMessage({
  icon: Icon,
  tone,
  title,
  action,
  onAction,
}: {
  icon: LucideIcon;
  tone?: 'danger'; // W1 `load-error`: octagon-x in `danger`
  title: string;
  action: string;
  onAction: () => void;
}) {
  return (
    <div className={styles.message}>
      <Icon
        className={tone === 'danger' ? styles.danger : styles.icon}
        size={24}
        aria-hidden
      />
      <p className={styles.title} role="alert">
        {title}
      </p>
      <Button variant="secondary" size="S" onClick={onAction}>
        {action}
      </Button>
    </div>
  );
}

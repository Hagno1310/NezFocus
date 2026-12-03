import mascot from '../../assets/mascot-neutral.webp';
import { Button } from './Button';
import styles from './EmptyState.module.css';

// C-14 EmptyState, the web's one mascot (W1 `empty`, Runtime `neutral` 96; DESIGN.md › Web quản
// trị › Mascot): mascot, title `title-2`, one line, an optional secondary button.
export function EmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div className={styles.empty} role="status">
      <img
        src={mascot}
        alt=""
        width={96}
        height={96}
        className={styles.mascot}
      />
      <p className={styles.title}>{title}</p>
      <p className={styles.text}>{text}</p>
      {action && (
        <Button variant="secondary" size="S" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}

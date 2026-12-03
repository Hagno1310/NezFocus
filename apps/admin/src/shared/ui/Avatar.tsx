import { User } from 'lucide-react';
import styles from './Avatar.module.css';

const initial = (name: string) =>
  [...name.trim()][0]?.toLocaleUpperCase('vi') ?? '?';

// A letter in a `surface-3` circle (W1 frames); `name` null = a deleted account (C-49 `deleted`).
export function Avatar({ name, size }: { name: string | null; size: 24 | 40 }) {
  return (
    <span
      className={styles.avatar}
      style={{ width: size, height: size }}
      data-size={size}
      aria-hidden
    >
      {name === null ? <User size={size / 2} /> : initial(name)}
    </span>
  );
}

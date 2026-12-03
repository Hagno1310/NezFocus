import { LoaderCircle } from 'lucide-react';
import type { ButtonHTMLAttributes, Ref } from 'react';
import styles from './Button.module.css';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger';
  // C-01 on the web: S 40 (toolbars, page messages), M 44 (DecisionPanel), L 48 (sign-in).
  size?: 'S' | 'M' | 'L';
  block?: boolean;
  // Keeps its width; clicks are the caller's to ignore (spec W4 C1: a second Enter does nothing).
  loading?: boolean;
  ref?: Ref<HTMLButtonElement>;
};

export function Button({
  variant = 'primary',
  size = 'M',
  block = false,
  loading = false,
  className,
  children,
  ...rest
}: Props) {
  return (
    <button
      type="button"
      {...rest}
      aria-busy={loading || undefined}
      className={[
        styles.button,
        styles[variant],
        styles[size],
        block && styles.block,
        loading && styles.loading,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className={styles.label}>{children}</span>
      {loading && (
        <LoaderCircle className={styles.spinner} size={18} aria-hidden />
      )}
    </button>
  );
}

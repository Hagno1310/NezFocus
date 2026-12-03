import { Eye, EyeOff, OctagonX, type LucideIcon } from 'lucide-react';
import { useId, useState, type InputHTMLAttributes, type Ref } from 'react';
import styles from './TextField.module.css';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: string;
  type?: 'text' | 'email' | 'password';
  error?: string;
  // A neutral line under the field, e.g. "Caps Lock đang bật." (spec W4 Q8).
  hint?: { icon: LucideIcon; text: string };
  ref?: Ref<HTMLInputElement>;
};

// C-02 TextField: the label always sits above the box (a floating label clips Vietnamese marks).
// `password` has the show / hide button (eye, eye-off).
export function TextField({
  label,
  type = 'text',
  error,
  hint,
  className,
  ref,
  ...input
}: Props) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const line = error
    ? { icon: OctagonX, text: error, tone: styles.danger }
    : hint
      ? { ...hint, tone: styles.neutral }
      : null;
  const Line = line?.icon;

  return (
    <div className={[styles.field, className].filter(Boolean).join(' ')}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <div className={`${styles.box} ${error ? styles.boxError : ''}`}>
        <input
          {...input}
          ref={ref}
          id={id}
          className={styles.input}
          type={type === 'password' && shown ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={line ? `${id}-line` : undefined}
        />
        {type === 'password' && (
          <button
            type="button"
            className={styles.trailing}
            aria-label={shown ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            onClick={() => setShown((s) => !s)}
          >
            {shown ? (
              <EyeOff size={20} aria-hidden />
            ) : (
              <Eye size={20} aria-hidden />
            )}
          </button>
        )}
      </div>
      {line && Line && (
        <div id={`${id}-line`} className={`${styles.line} ${line.tone}`}>
          <Line size={16} aria-hidden className={styles.lineIcon} />
          <span>{line.text}</span>
        </div>
      )}
    </div>
  );
}

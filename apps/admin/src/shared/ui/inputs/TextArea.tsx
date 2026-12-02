import { useId, useLayoutEffect, useRef } from 'react';
import { capChars, charCount } from '../../format/text';
import styles from './inputs.module.css';

// C-50 TextArea: grows with the text up to 6 lines, then scrolls inside (W1: text never spills
// out of the border). The counter "{n}/{max}" shows once something is typed; no typing past
// `max`, and the counter turns `danger` there (C-50 › Giới hạn).
export function TextArea({
  label,
  value,
  onChange,
  max,
  placeholder,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  max: number;
  placeholder?: string;
  disabled?: boolean;
}) {
  const id = useId();
  const box = useRef<HTMLTextAreaElement>(null);
  const count = charCount(value);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [value]);

  return (
    <div className={styles.field}>
      <label className={styles.groupLabel} htmlFor={id}>
        {label}
      </label>
      <textarea
        ref={box}
        id={id}
        rows={1}
        className={styles.textarea}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        aria-describedby={value ? `${id}-count` : undefined}
        onChange={(e) => onChange(capChars(e.target.value, max))}
      />
      {value && (
        <span
          id={`${id}-count`}
          className={`${styles.counter} ${count >= max ? styles.counterFull : ''}`}
        >
          {count}/{max}
        </span>
      )}
    </div>
  );
}

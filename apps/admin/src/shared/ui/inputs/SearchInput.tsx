import { Search, X } from 'lucide-react';
import { useRef, type KeyboardEvent, type RefObject } from 'react';
import styles from './inputs.module.css';

// C-45 SearchInput: 340 × 40, icon `search` 16, ✕ when there is text. The label is for screen
// readers only (the placeholder says it on screen). `className` sets a page's own width (W1: 320,
// ~240 at 1024).
export function SearchInput({
  label,
  placeholder,
  value,
  onChange,
  onKeyDown,
  inputRef,
  className,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
  inputRef?: RefObject<HTMLInputElement | null>;
  className?: string;
}) {
  const own = useRef<HTMLInputElement>(null);
  const input = inputRef ?? own;
  return (
    <div
      className={className ? `${styles.search} ${className}` : styles.search}
    >
      <Search size={16} aria-hidden className={styles.searchIcon} />
      <input
        ref={input}
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        className={styles.searchInput}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
      />
      {value && (
        <button
          type="button"
          className={styles.searchClear}
          aria-label="Xóa chữ tìm"
          onClick={() => {
            onChange('');
            input.current?.focus();
          }}
        >
          <X size={16} aria-hidden />
        </button>
      )}
    </div>
  );
}

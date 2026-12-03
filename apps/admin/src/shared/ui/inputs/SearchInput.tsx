import { Search, X } from 'lucide-react';
import { useRef } from 'react';
import styles from './inputs.module.css';

// C-45 SearchInput: 340 × 40, icon `search` 16, ✕ when there is text. The label is for screen
// readers only (the placeholder says it on screen).
export function SearchInput({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className={styles.search}>
      <Search size={16} aria-hidden className={styles.searchIcon} />
      <input
        ref={input}
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        className={styles.searchInput}
        onChange={(e) => onChange(e.target.value)}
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

import { useRef, type KeyboardEvent } from 'react';
import styles from './inputs.module.css';

export type SegmentOption = { value: string; label: string };

// C-45 SegmentFilter: 2–5 joined choices, the chosen one `text-primary` with `bg` text. A
// radiogroup: Tab enters on the chosen one, arrows move and choose (C-45 › Accessibility).
export function SegmentFilter({
  label,
  options,
  value,
  onChange,
  size = 36,
  block = false,
  disabled = false,
}: {
  label: string;
  options: SegmentOption[];
  value: string | null;
  onChange: (value: string) => void;
  // 36 in a filter bar, 40 beside an S button (Tổng quan), 36 in the DecisionPanel, 28 on the
  // evidence frame's caption row (W1 "Lúc báo cáo / Hiện tại").
  size?: 28 | 36 | 40;
  block?: boolean;
  disabled?: boolean;
}) {
  const group = useRef<HTMLDivElement>(null);
  const at = options.findIndex((o) => o.value === value);

  const onKey = (event: KeyboardEvent) => {
    const step =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : 0;
    if (!step) return;
    event.preventDefault();
    const next = (Math.max(at, 0) + step + options.length) % options.length;
    onChange(options[next]!.value);
    group.current
      ?.querySelectorAll<HTMLButtonElement>('[role=radio]')
      [next]?.focus();
  };

  return (
    <div
      ref={group}
      role="radiogroup"
      aria-label={label}
      className={`${styles.segment} ${block ? styles.segmentBlock : ''}`}
      style={{ height: size }}
      onKeyDown={onKey}
    >
      {options.map((option, i) => {
        const checked = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked || (at === -1 && i === 0) ? 0 : -1}
            disabled={disabled}
            className={styles.segmentItem}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

import { Check, ChevronDown, CircleX } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { Button } from '../Button';
import menu from '../menu/Menu.module.css';
import { moveFocus, useMenu } from '../menu/useMenu';
import { checkDays, dayField } from './dateRange';
import styles from './FilterSelect.module.css';

export type DateRangeValue =
  { preset: string } | { days: { from: string; to: string } }; // YYYY-MM-DD, from ≤ to

const CUSTOM = 'Chọn khoảng ngày…';

// C-45 DateRangeMenu (W3 Nhật ký "Thời gian", frames d6HZdY / kIpjp): the presets, then
// "Chọn khoảng ngày…" opens two dd/mm/yyyy fields and "Áp dụng".
export function DateRangeMenu({
  label,
  presets,
  value,
  defaultPreset,
  text,
  onChange,
}: {
  label: string;
  presets: { value: string; label: string }[];
  value: DateRangeValue;
  defaultPreset: string;
  text: string; // what the button shows after "{label}: "
  onChange: (value: DateRangeValue) => void;
}) {
  const { open, setOpen, close, root, button, menuId } = useMenu();
  const panel = useRef<HTMLDivElement>(null);
  const fromInput = useRef<HTMLInputElement>(null);
  const id = useId();
  const current = 'days' in value ? value.days : null;
  const [custom, setCustom] = useState(false);
  const [fromText, setFromText] = useState('');
  const [toText, setToText] = useState('');
  const check = checkDays(fromText, toText);
  const active = 'days' in value || value.preset !== defaultPreset;

  const toggle = () => {
    setCustom(!!current);
    setFromText(current ? dayField(current.from) : '');
    setToText(current ? dayField(current.to) : '');
    setOpen(!open);
    requestAnimationFrame(() =>
      panel.current?.querySelector<HTMLElement>('[role=option]')?.focus(),
    );
  };

  const pickPreset = (preset: string) => {
    onChange({ preset });
    close();
  };

  const openCustom = () => {
    setCustom(true);
    requestAnimationFrame(() => fromInput.current?.focus());
  };

  const apply = () => {
    if (!check.days) return;
    onChange({ days: check.days });
    close();
  };

  const field = (
    which: 'from' | 'to',
    fieldLabel: string,
    text: string,
    set: (t: string) => void,
    error: string | null,
  ) => (
    <label className={styles.dateField}>
      <span className={styles.dateLabel}>{fieldLabel}</span>
      <input
        ref={which === 'from' ? fromInput : undefined}
        className={`${styles.dateInput} ${error ? styles.dateInvalid : ''}`}
        inputMode="numeric"
        placeholder="dd/mm/yyyy"
        maxLength={10}
        value={text}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') apply();
        }}
      />
    </label>
  );
  const error = check.fromError ?? check.toError;

  return (
    <div className={menu.root} ref={root}>
      <button
        ref={button}
        type="button"
        className={`${styles.button} ${active ? styles.active : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={toggle}
      >
        {label}: {text}
        <ChevronDown size={14} aria-hidden className={styles.chevron} />
      </button>
      {open && (
        <div
          ref={panel}
          id={menuId}
          className={`${menu.panel} ${styles.panel} ${styles.datePanel}`}
        >
          <div
            role="listbox"
            aria-label={label}
            className={menu.list}
            onKeyDown={(e) => moveFocus(e, '[role=option]')}
          >
            {[...presets, { value: CUSTOM, label: CUSTOM }].map((p) => {
              const chosen =
                p.value === CUSTOM
                  ? custom
                  : !custom && 'preset' in value && value.preset === p.value;
              return (
                <button
                  key={p.value}
                  type="button"
                  role="option"
                  aria-selected={chosen}
                  className={menu.item}
                  onClick={() =>
                    p.value === CUSTOM ? openCustom() : pickPreset(p.value)
                  }
                >
                  <span className={menu.itemLabel}>{p.label}</span>
                  {chosen && (
                    <Check size={16} aria-hidden className={menu.check} />
                  )}
                </button>
              );
            })}
          </div>
          {custom && (
            <div className={styles.dateBody}>
              <div className={styles.dateFields}>
                {field(
                  'from',
                  'Từ ngày',
                  fromText,
                  setFromText,
                  check.fromError,
                )}
                {field('to', 'Đến ngày', toText, setToText, check.toError)}
              </div>
              {error && (
                <p id={`${id}-error`} className={styles.dateError} role="alert">
                  <CircleX size={16} aria-hidden />
                  <span>{error}</span>
                </p>
              )}
              <Button size="S" block disabled={!check.days} onClick={apply}>
                Áp dụng
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

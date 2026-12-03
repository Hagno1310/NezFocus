import { Check, ChevronDown, OctagonX } from 'lucide-react';
import { useId, useImperativeHandle, useRef } from 'react';
import menu from '../menu/Menu.module.css';
import { moveFocus, useMenu } from '../menu/useMenu';
import styles from './inputs.module.css';

export type SelectOption = { value: string; label: string };

// C-50 SelectField: 40, `border-input`, value + `chevron-down`; the menu is FilterSelect's single
// menu (check at the current value). `error` is C-50 `missing-reason`: 2 `danger` + a line.
export function SelectField({
  label,
  options,
  value,
  onChange,
  placeholder = '',
  error,
  disabled = false,
  ref,
}: {
  label: string;
  options: SelectOption[];
  value: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  ref?: React.Ref<HTMLButtonElement>;
}) {
  const id = useId();
  const { open, setOpen, close, root, button, menuId } = useMenu();
  const list = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.value === value);

  useImperativeHandle(ref, () => button.current!, [button]);

  return (
    <div className={styles.field}>
      <span className={styles.groupLabel} id={`${id}-label`}>
        {label}
      </span>
      <div className={`${menu.root} ${styles.selectRoot}`} ref={root}>
        <button
          ref={button}
          type="button"
          className={`${styles.select} ${error ? styles.selectError : ''}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          aria-labelledby={`${id}-label ${id}-value`}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          disabled={disabled}
          onClick={() => {
            setOpen(!open);
            requestAnimationFrame(() =>
              list.current
                ?.querySelector<HTMLElement>(
                  '[aria-selected=true], [role=option]',
                )
                ?.focus(),
            );
          }}
        >
          <span
            id={`${id}-value`}
            className={current ? styles.selectValue : styles.selectPlaceholder}
          >
            {current?.label ?? placeholder}
          </span>
          <ChevronDown size={16} aria-hidden className={styles.chevron} />
        </button>
        {open && (
          <div
            ref={list}
            id={menuId}
            role="listbox"
            aria-labelledby={`${id}-label`}
            className={menu.panel}
            onKeyDown={(e) => moveFocus(e, '[role=option]')}
          >
            <div className={menu.list}>
              {options.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={option.value === value}
                  className={menu.item}
                  onClick={() => {
                    onChange(option.value);
                    close();
                  }}
                >
                  <span className={menu.itemLabel}>{option.label}</span>
                  {option.value === value && (
                    <Check size={16} aria-hidden className={menu.check} />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      {error && (
        <span id={`${id}-error`} className={styles.errorLine}>
          <OctagonX size={16} aria-hidden />
          {error}
        </span>
      )}
    </div>
  );
}

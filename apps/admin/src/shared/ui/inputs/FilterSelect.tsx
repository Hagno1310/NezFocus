import { Check, ChevronDown, Search, X } from 'lucide-react';
import { Fragment, useRef, useState } from 'react';
import menu from '../menu/Menu.module.css';
import { moveFocus, useMenu } from '../menu/useMenu';
import styles from './FilterSelect.module.css';

// `suffix`: muted words after the label, not searched ("(đã vô hiệu hóa)").
export type FilterOption = {
  value: string;
  label: string;
  group?: string;
  suffix?: string;
};

type Common = {
  label: string;
  options: FilterOption[];
  // `searchable` (W3 Người làm): a search box always on top; `noun` fills "Không có {noun} nào khớp".
  search?: { placeholder: string; noun: string };
};

type Single = Common & {
  multiple?: false;
  value: string;
  // The page's default; the label turns 600 when the value differs (C-45 `active`).
  defaultValue: string;
  onChange: (value: string) => void;
};

type Multi = Common & {
  multiple: true;
  value: string[];
  onChange: (value: string[]) => void;
};

const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLocaleLowerCase('vi');

// C-45 FilterSelect: "{Tên}: {giá trị}" (single) or "{Tên} ({n})" (multiple), options in groups
// (`grouped`), optional search box (`searchable`). A rule closes a group (frames E5GdO, vJRp9):
// none between a leading "Tất cả" and the first group's label.
export function FilterSelect(props: Single | Multi) {
  const { label, options, search } = props;
  const { open, setOpen, close, root, button, menuId } = useMenu();
  const panel = useRef<HTMLDivElement>(null);
  const searchBox = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');

  const chosen = (value: string) =>
    props.multiple ? props.value.includes(value) : props.value === value;
  const active = props.multiple
    ? props.value.length > 0
    : props.value !== props.defaultValue;
  const text = props.multiple
    ? active
      ? `${label} (${props.value.length})`
      : label
    : `${label}: ${options.find((o) => o.value === props.value)?.label ?? ''}`;

  const shown = query
    ? options.filter((o) => fold(o.label).includes(fold(query)))
    : options;

  const pick = (value: string) => {
    if (props.multiple)
      props.onChange(
        chosen(value)
          ? props.value.filter((v) => v !== value)
          : [...props.value, value],
      );
    else {
      props.onChange(value);
      close();
    }
  };

  const toggle = () => {
    setQuery('');
    setOpen(!open);
    requestAnimationFrame(() =>
      panel.current
        ?.querySelector<HTMLElement>(
          'input, [role=option], [role=menuitemcheckbox]',
        )
        ?.focus(),
    );
  };

  return (
    <div className={menu.root} ref={root}>
      <button
        ref={button}
        type="button"
        className={`${styles.button} ${active ? styles.active : ''}`}
        aria-haspopup={props.multiple ? 'menu' : 'listbox'}
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={toggle}
      >
        {text}
        <ChevronDown size={14} aria-hidden className={styles.chevron} />
      </button>
      {open && (
        <div
          ref={panel}
          id={menuId}
          className={`${menu.panel} ${styles.panel}`}
          role={props.multiple ? 'menu' : 'listbox'}
          aria-label={label}
          onKeyDown={(e) => {
            moveFocus(e, 'input, [role=option], [role=menuitemcheckbox]');
            if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
              const first = shown[0];
              if (first) pick(first.value);
            }
          }}
        >
          {search && (
            <div className={menu.search}>
              <Search size={14} aria-hidden />
              <input
                ref={searchBox}
                className={menu.searchInput}
                placeholder={search.placeholder}
                aria-label={search.placeholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button
                  type="button"
                  className={styles.clearSearch}
                  aria-label="Xóa tìm kiếm"
                  onClick={() => {
                    setQuery('');
                    searchBox.current?.focus();
                  }}
                >
                  <X size={14} aria-hidden />
                </button>
              )}
            </div>
          )}
          <div className={menu.list}>
            {shown.length === 0 && search && (
              <div className={menu.none}>
                Không có {search.noun} nào khớp “{query}”
              </div>
            )}
            {shown.map((option, i) => {
              const group = option.group;
              const before = shown[i - 1]?.group;
              const isChosen = chosen(option.value);
              return (
                <Fragment key={option.value}>
                  {before && before !== group && (
                    <div className={menu.separator} />
                  )}
                  {group && group !== before && (
                    <div className={menu.groupLabel}>{group}</div>
                  )}
                  <button
                    type="button"
                    role={props.multiple ? 'menuitemcheckbox' : 'option'}
                    aria-checked={props.multiple ? isChosen : undefined}
                    aria-selected={props.multiple ? undefined : isChosen}
                    className={menu.item}
                    onClick={() => pick(option.value)}
                  >
                    {props.multiple && (
                      <span
                        className={`${styles.tick} ${isChosen ? styles.ticked : ''}`}
                        aria-hidden
                      >
                        {isChosen && <Check size={12} strokeWidth={3} />}
                      </span>
                    )}
                    <span className={menu.itemLabel}>
                      {option.label}
                      {option.suffix && (
                        <span className={styles.suffix}> {option.suffix}</span>
                      )}
                    </span>
                    {!props.multiple && isChosen && (
                      <Check size={16} aria-hidden className={menu.check} />
                    )}
                  </button>
                </Fragment>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

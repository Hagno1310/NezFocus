import type { AdminProfile } from '@nezfocus/shared';
import { Check, ChevronsUpDown, LogOut } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { ThemePreference } from '../../shared/theme/theme';
import styles from './AccountMenu.module.css';

const THEMES: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'Theo hệ thống' },
  { value: 'light', label: 'Sáng' },
  { value: 'dark', label: 'Tối' },
];

type Props = {
  admin: AdminProfile;
  theme: ThemePreference;
  onTheme: (theme: ThemePreference) => void;
  onSignOut: () => void;
  // The board shows the menu open; the dev gallery passes this.
  defaultOpen?: boolean;
};

// C-42 AccountButton + AccountMenu: opens 8 above the button; Esc or a click outside closes it.
export function AccountMenu({
  admin,
  theme,
  onTheme,
  onSignOut,
  defaultOpen = false,
}: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  const initial =
    [...admin.display_name.trim()][0]?.toLocaleUpperCase('vi') ?? '?';

  return (
    <div className={styles.root} ref={root}>
      {open && (
        <div
          className={styles.menu}
          id={menuId}
          role="menu"
          aria-label="Tài khoản"
        >
          <div className={styles.head}>
            <div className={styles.name}>{admin.display_name}</div>
            <div className={styles.email}>{admin.email}</div>
            <div className={styles.hint}>
              Đổi tên hoặc mật khẩu: nhờ người vận hành NezFocus.
            </div>
          </div>
          <div className={styles.separator} role="separator" />
          <div
            className={styles.group}
            role="group"
            aria-labelledby={`${menuId}-theme`}
          >
            <div className={styles.groupLabel} id={`${menuId}-theme`}>
              Giao diện
            </div>
            {THEMES.map((t) => (
              <button
                key={t.value}
                type="button"
                role="menuitemradio"
                aria-checked={theme === t.value}
                className={styles.item}
                onClick={() => onTheme(t.value)}
              >
                <span className={styles.itemLabel}>{t.label}</span>
                {theme === t.value && (
                  <Check size={16} className={styles.check} aria-hidden />
                )}
              </button>
            ))}
          </div>
          <div className={styles.separator} role="separator" />
          <button
            type="button"
            role="menuitem"
            className={styles.item}
            onClick={onSignOut}
          >
            <LogOut size={16} className={styles.logoutIcon} aria-hidden />
            <span className={styles.itemLabel}>Đăng xuất</span>
          </button>
        </div>
      )}
      <button
        ref={button}
        type="button"
        className={styles.button}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`Tài khoản: ${admin.display_name}, mở menu`}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={styles.avatar} aria-hidden>
          {initial}
        </span>
        <span className={styles.text}>
          <span className={styles.buttonName}>{admin.display_name}</span>
          <span className={styles.buttonSub}>Tài khoản admin</span>
        </span>
        <ChevronsUpDown size={16} className={styles.chevron} aria-hidden />
      </button>
    </div>
  );
}

import type { AdminProfile } from '@nezfocus/shared';
import { Link, useLocation } from 'react-router';
import type { ThemePreference } from '../../shared/theme/theme';
import { Logo } from '../../shared/ui/Logo';
import { AccountMenu } from './AccountMenu';
import { activeNav, badgeText, NAV } from './nav';
import styles from './AdminSidebar.module.css';

type Props = {
  admin: AdminProfile;
  theme: ThemePreference;
  onTheme: (theme: ThemePreference) => void;
  onSignOut: () => void;
  // Reports waiting for an admin (C-42 badge). Filled by the reports queue, P4-A4.
  reportsWaiting?: number;
  accountMenuOpen?: boolean;
};

// C-42 AdminSidebar.
export function AdminSidebar({
  admin,
  theme,
  onTheme,
  onSignOut,
  reportsWaiting = 0,
  accountMenuOpen,
}: Props) {
  const { pathname } = useLocation();
  const active = activeNav(pathname);
  const badge = badgeText(reportsWaiting);

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.logo}>
          <Logo size={20} />
        </span>
        <span className={styles.brandText}>
          <span className={styles.brandName}>NezFocus</span>
          <span className={styles.brandSub}>Quản trị</span>
        </span>
      </div>
      <nav className={styles.nav} aria-label="Điều hướng quản trị">
        {NAV.map((item) => {
          const selected = item === active;
          const Icon = item.icon;
          const withBadge = item.path === '/reports' && badge;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={styles.item}
              aria-current={selected ? 'page' : undefined}
              aria-label={
                withBadge
                  ? `${item.label}, ${reportsWaiting} việc cần admin`
                  : undefined
              }
            >
              <Icon size={18} className={styles.icon} aria-hidden />
              <span className={styles.label}>{item.label}</span>
              {withBadge && (
                <span className={styles.badge} aria-hidden>
                  {badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className={styles.footer}>
        <AccountMenu
          admin={admin}
          theme={theme}
          onTheme={onTheme}
          onSignOut={onSignOut}
          defaultOpen={accountMenuOpen}
        />
      </div>
    </aside>
  );
}

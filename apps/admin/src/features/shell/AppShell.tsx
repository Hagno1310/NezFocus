import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Outlet, useLocation } from 'react-router';
import { adminReports } from '../../data/repositories';
import { useTheme } from '../../shared/theme/theme';
import { reportKeys } from '../reports/reportQueries';
import { useSession } from '../session/session';
import { AdminSidebar } from './AdminSidebar';
import styles from './AppShell.module.css';

// Pages inside the frame: sidebar + content. Below 1024 the whole frame keeps 1024 and the window
// scrolls sideways, sidebar included (SRS 4.11, duyệt W4 02/11/2026).
export function AppShell() {
  const { admin, signOut } = useSession();
  const { preference, setPreference } = useTheme();
  const { pathname } = useLocation();
  // C-42 badge: cases needing an admin (REQ-ADMIN-03 AC8), reloaded on every page change.
  const counts = useQuery({
    queryKey: reportKeys.counts(pathname),
    queryFn: () => adminReports.counts(),
    placeholderData: keepPreviousData,
  });
  return (
    <div className={styles.shell}>
      <AdminSidebar
        admin={admin}
        reportsWaiting={counts.data?.needs_admin}
        theme={preference}
        onTheme={setPreference}
        onSignOut={() => void signOut()}
      />
      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  );
}

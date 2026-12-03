import { Outlet } from 'react-router';
import { useTheme } from '../../shared/theme/theme';
import { useSession } from '../session/session';
import { AdminSidebar } from './AdminSidebar';
import styles from './AppShell.module.css';

// Pages inside the frame: sidebar + content. Below 1024 the whole frame keeps 1024 and the window
// scrolls sideways, sidebar included (SRS 4.11, duyệt W4 02/11/2026).
export function AppShell() {
  const { admin, signOut } = useSession();
  const { preference, setPreference } = useTheme();
  return (
    <div className={styles.shell}>
      <AdminSidebar
        admin={admin}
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

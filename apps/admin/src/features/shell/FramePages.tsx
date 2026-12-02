import { SearchX, TriangleAlert } from 'lucide-react';
import { useNavigate } from 'react-router';
import { PageMessage } from '../../shared/ui/PageMessage';
import styles from './FramePages.module.css';
import { usePageTitle } from './usePageTitle';

// S-ADM-APP-01 `not-found`: an unknown URL, inside the frame, no sidebar item lit.
export function NotFoundPage() {
  usePageTitle('Không có trang này');
  const navigate = useNavigate();
  return (
    <div className={styles.centre}>
      <PageMessage
        icon={SearchX}
        title="Không có trang này"
        action="Về Tổng quan"
        onAction={() => navigate('/')}
      />
    </div>
  );
}

// S-ADM-APP-01 `crash`: a page failed to draw (the web's fault, not the network's). The page's
// sidebar item stays lit; the tab title stays the page's own.
export function CrashPage() {
  return (
    <div className={styles.centre}>
      <PageMessage
        icon={TriangleAlert}
        title="Trang này gặp lỗi khi hiển thị."
        action="Tải lại trang"
        onAction={() => window.location.reload()}
      />
    </div>
  );
}

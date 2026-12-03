import { ErrorCode } from '@nezfocus/shared';
import { useQuery } from '@tanstack/react-query';
import { OctagonX, SearchX } from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { ApiError } from '../../data/api/client';
import { adminServers } from '../../data/repositories';
import { PageMessage } from '../../shared/ui/PageMessage';
import { BackLink } from '../../shared/ui/page/PageHeader';
import { fillToWindowBottom } from '../reports/case/fillToWindowBottom';
import styles from '../reports/case/CasePage.module.css';
import { usePageTitle } from '../shell/usePageTitle';
import type { UserLinkState } from '../users/userQueries';
import { serverKeys } from './serverQueries';
import { ServerView } from './ServerView';

const notFound = (e: unknown) =>
  e instanceof ApiError && e.code === ErrorCode.NotFound;

// S-ADM-SRV-02 · Chi tiết server (REQ-ADMIN-05).
export function ServerPage() {
  usePageTitle('Server');
  const { id = '' } = useParams();
  const valid = /^\d{1,20}$/.test(id);
  const location = useLocation();
  const navigate = useNavigate();
  const back = (location.state as UserLinkState | null)?.from ?? '/servers';

  const detail = useQuery({
    queryKey: serverKeys.detail(id),
    queryFn: () => adminServers.detail(id),
    enabled: valid,
    retry: (count, e) => !notFound(e) && count < 2,
  });

  if (!valid || notFound(detail.error))
    return (
      <div className={styles.message}>
        <PageMessage
          icon={SearchX}
          title="Không có server này"
          action="Về danh sách server"
          onAction={() => void navigate('/servers')}
        />
      </div>
    );

  if (detail.isError)
    return (
      <>
        <BackLink to={back}>Server</BackLink>
        <div className={styles.message}>
          <PageMessage
            icon={OctagonX}
            tone="danger"
            title="Không tải được server này."
            action="Thử lại"
            onAction={() => void detail.refetch()}
          />
        </div>
      </>
    );

  if (!detail.data) return <ServerSkeleton back={back} />;
  return <ServerView key={id} server={detail.data} back={back} />;
}

// `loading`: W1's skeleton (S-ADM-RPT-02 · loading) without a pager.
function ServerSkeleton({ back }: { back: string }) {
  const bar = (width: number | string, height = 16) => (
    <span className={styles.bone} style={{ width, height }} />
  );
  return (
    <div className={styles.page} aria-busy="true">
      <BackLink to={back}>Server</BackLink>
      <div className={styles.skeletonTitle}>
        {bar(40, 40)}
        {bar(220, 28)}
      </div>
      <div className={styles.skeletonStrip}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={styles.skeletonCell}>
            {bar(80, 12)}
            {bar(140)}
            {bar(110, 12)}
          </div>
        ))}
      </div>
      <div className={styles.columns}>
        <div className={styles.main}>
          {bar(180, 24)}
          {bar('100%', 120)}
          {bar(160, 24)}
          {bar('100%', 160)}
        </div>
        <div className={styles.aside} ref={fillToWindowBottom}>
          {bar(80, 12)}
          {bar('70%')}
          {bar('70%')}
        </div>
      </div>
    </div>
  );
}

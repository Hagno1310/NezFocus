import { ErrorCode } from '@nezfocus/shared';
import { useQuery } from '@tanstack/react-query';
import { OctagonX, SearchX } from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { ApiError } from '../../data/api/client';
import { adminUsers } from '../../data/repositories';
import { PageMessage } from '../../shared/ui/PageMessage';
import { BackLink } from '../../shared/ui/page/PageHeader';
import { fillToWindowBottom } from '../reports/case/fillToWindowBottom';
import styles from '../reports/case/CasePage.module.css';
import { usePageTitle } from '../shell/usePageTitle';
import { DeletedUserView, UserView } from './UserView';
import { userKeys, type UserLinkState } from './userQueries';

const notFound = (e: unknown) =>
  e instanceof ApiError && e.code === ErrorCode.NotFound;

// S-ADM-USR-02 · Chi tiết người dùng (REQ-ADMIN-04).
export function UserPage() {
  usePageTitle('Người dùng');
  const { id = '' } = useParams();
  const valid = /^\d{1,20}$/.test(id);
  const location = useLocation();
  const navigate = useNavigate();
  const back = (location.state as UserLinkState | null)?.from ?? '/users';

  const detail = useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => adminUsers.detail(id),
    enabled: valid,
    retry: (count, e) => !notFound(e) && count < 2,
  });

  if (!valid || notFound(detail.error))
    return (
      <div className={styles.message}>
        <PageMessage
          icon={SearchX}
          title="Không có người dùng này"
          action="Về danh sách người dùng"
          onAction={() => void navigate('/users')}
        />
      </div>
    );

  if (detail.isError)
    return (
      <>
        <BackLink to={back}>Người dùng</BackLink>
        <div className={styles.message}>
          <PageMessage
            icon={OctagonX}
            tone="danger"
            title="Không tải được người dùng này."
            action="Thử lại"
            onAction={() => void detail.refetch()}
          />
        </div>
      </>
    );

  if (!detail.data) return <UserSkeleton back={back} />;
  if (detail.data.deleted)
    return <DeletedUserView user={detail.data} back={back} />;
  return <UserView key={id} user={detail.data} back={back} />;
}

// `loading`: W1's skeleton (S-ADM-RPT-02 · loading) without a pager.
function UserSkeleton({ back }: { back: string }) {
  const bar = (width: number | string, height = 16) => (
    <span className={styles.bone} style={{ width, height }} />
  );
  return (
    <div className={styles.page} aria-busy="true">
      <BackLink to={back}>Người dùng</BackLink>
      <div className={styles.skeletonTitle}>
        {bar(40, 40)}
        {bar(220, 28)}
      </div>
      <div className={styles.skeletonStrip}>
        {[0, 1, 2, 3].map((i) => (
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

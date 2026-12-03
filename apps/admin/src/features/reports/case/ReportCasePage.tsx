import { ErrorCode, type AdminReportDetail } from '@nezfocus/shared';
import { useQuery } from '@tanstack/react-query';
import { OctagonX, SearchX } from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { ApiError } from '../../../data/api/client';
import { adminReports } from '../../../data/repositories';
import { PageMessage } from '../../../shared/ui/PageMessage';
import { BackLink } from '../../../shared/ui/page/PageHeader';
import { usePageTitle } from '../../shell/usePageTitle';
import type { CaseLinkState } from '../ReportsQueuePage';
import { reportKeys } from '../reportQueries';
import { fillToWindowBottom } from './fillToWindowBottom';
import styles from './CasePage.module.css';
import { CaseView } from './CaseView';

const notFound = (e: unknown) =>
  e instanceof ApiError && e.code === ErrorCode.NotFound;

// S-ADM-RPT-02 · Xử lý một việc (REQ-ADMIN-03), named by its case number (/reports/57).
export function ReportCasePage() {
  usePageTitle('Báo cáo');
  const params = useParams();
  const caseNo = Number(params.caseNo);
  const valid = Number.isInteger(caseNo) && caseNo > 0;
  const location = useLocation();
  const navigate = useNavigate();
  const link = (location.state ?? null) as CaseLinkState | null;
  const back = link?.from ?? '/reports';

  const detail = useQuery({
    queryKey: reportKeys.detail(caseNo),
    queryFn: () => adminReports.detail(caseNo),
    enabled: valid,
    retry: (count, e) => !notFound(e) && count < 2,
  });

  if (!valid || notFound(detail.error))
    return (
      <div className={styles.message}>
        <PageMessage
          icon={SearchX}
          title={`Không có việc #${params.caseNo}`}
          action="Về hàng đợi"
          onAction={() => void navigate(back)}
        />
      </div>
    );

  if (detail.isError)
    return (
      <>
        <BackLink to={back}>Hàng đợi</BackLink>
        <div className={styles.message}>
          <PageMessage
            icon={OctagonX}
            tone="danger"
            title="Không tải được việc này."
            action="Thử lại"
            onAction={() => void detail.refetch()}
          />
        </div>
      </>
    );

  if (!detail.data) return <CaseSkeleton back={back} />;

  return (
    <CaseView
      key={caseNo}
      detail={detail.data as AdminReportDetail}
      from={back}
      queue={link?.queue}
    />
  );
}

// `loading`: the shapes of the page, no pager, chip or button (frame fS6BW).
function CaseSkeleton({ back }: { back: string }) {
  const bar = (width: number | string, height = 16) => (
    <span className={styles.bone} style={{ width, height }} />
  );
  return (
    <div className={styles.page} aria-busy="true">
      <BackLink to={back}>Hàng đợi</BackLink>
      <div className={styles.skeletonTitle}>
        {bar(56, 28)}
        {bar(280, 28)}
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
          {bar(140, 24)}
          {bar('80%', 14)}
          {bar('100%', 300)}
          {bar(120, 24)}
          {bar('100%', 64)}
          {bar('100%', 64)}
        </div>
        <div className={styles.aside} ref={fillToWindowBottom}>
          {bar('100%', 180)}
          {bar(80, 12)}
          {bar('70%')}
          {bar('70%')}
          {bar('70%')}
        </div>
      </div>
    </div>
  );
}

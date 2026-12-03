import type { AdminReportDetail } from '@nezfocus/shared';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { REASON_LABEL } from '../../../domain/reports/reportText';
import { formatDateTimeCell } from '../../../shared/format/date';
import { Avatar } from '../../../shared/ui/Avatar';
import styles from './CasePage.module.css';

const SHOWN = 5;

// W1 "Báo cáo": every reporter, oldest first, 5 then "Xem thêm {n} báo cáo". `newFrom`: reports
// from this index came in after the admin opened the case (`40909`), marked "Mới".
export function ReportList({
  reports,
  newFrom,
}: {
  reports: AdminReportDetail['reports'];
  newFrom?: number;
}) {
  const [all, setAll] = useState(false);
  // New reports are never folded away behind "Xem thêm".
  const shown =
    all || newFrom !== undefined || reports.length <= SHOWN
      ? reports
      : reports.slice(0, SHOWN);
  return (
    <>
      <ul className={styles.reports}>
        {shown.map((r, i) => {
          const fresh = newFrom !== undefined && i >= newFrom;
          return (
            <li
              key={`${r.created_at}-${i}`}
              className={
                fresh ? `${styles.report} ${styles.fresh}` : styles.report
              }
            >
              <p className={styles.reportHead}>
                <span className={styles.reportReason}>
                  {REASON_LABEL[r.reason]}
                  {fresh && <span className={styles.newPill}>Mới</span>}
                </span>
                <span className={styles.mono}>
                  {formatDateTimeCell(r.created_at)}
                </span>
              </p>
              {r.description ? (
                <p className={styles.reportText}>“{r.description}”</p>
              ) : (
                <p className={styles.reportNone}>Không có mô tả</p>
              )}
              <p className={styles.reporter}>
                <Avatar name={r.reporter?.username ?? null} size={24} />
                {r.reporter?.username ?? 'Tài khoản đã bị xóa'}
              </p>
            </li>
          );
        })}
      </ul>
      {shown.length < reports.length && (
        <button
          type="button"
          className={styles.more}
          onClick={() => setAll(true)}
        >
          Xem thêm {reports.length - shown.length} báo cáo
          <ChevronDown size={16} aria-hidden />
        </button>
      )}
    </>
  );
}

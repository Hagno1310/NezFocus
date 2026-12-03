import type { AdminAuditItem } from '@nezfocus/shared';
import {
  MessageSquare,
  Server,
  Shield,
  User,
  UserX,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router';
import {
  actionText,
  actorText,
  detailText,
  targetView,
  type TargetIcon,
} from '../../domain/audit/auditText';
import { REASON_LABEL } from '../../domain/reports/reportText';
import { formatDateTimeCell } from '../../shared/format/date';
import type { Column } from '../../shared/ui/table/DataTable';
import { MonoCell, TextCell } from '../../shared/ui/table/cells';
import { NoteText } from '../reports/case/NoteText';
import styles from './AuditLogPage.module.css';

const ICON: Record<TargetIcon, LucideIcon> = {
  user: User,
  'user-x': UserX,
  message: MessageSquare,
  server: Server,
  admin: Shield,
};

const None = () => (
  <span className={styles.none} aria-label="không có">
    –
  </span>
);

function TargetCell({ item }: { item: AdminAuditItem }) {
  const t = targetView(item);
  const Icon = ICON[t.icon];
  return (
    <span className={styles.target}>
      <Icon size={16} aria-hidden className={styles.icon} />
      {t.href ? (
        <Link to={t.href} className={`${styles.cut} ${styles.link}`}>
          {t.text}
        </Link>
      ) : (
        <span className={styles.cut} title={t.text}>
          {t.text}
        </span>
      )}
    </span>
  );
}

// `Log/row` (frame ShnGd): 160 · 176 · 216 · 208 · 64 · 152 · the rest; 1024 hides Lý do and
// Ghi chú, Hành động and Đối tượng narrow to 176 and 136 (the page's CSS variables).
export const AUDIT_COLUMNS: Column<AdminAuditItem>[] = [
  {
    key: 'at',
    header: 'Thời gian',
    width: 160,
    cell: (i) => <MonoCell>{formatDateTimeCell(i.at)}</MonoCell>,
  },
  {
    key: 'actor',
    header: 'Người làm',
    width: 176,
    // edge `long-names`: two lines, then "…"; the whole name is in the "Người làm" menu.
    cell: (i) =>
      i.actor.kind === 'admin' ? (
        <TextCell wrap>{actorText(i.actor)}</TextCell>
      ) : (
        // Spec W3: "Người vận hành (CLI)" is never cut; it measures 144.2 in a 144 cell.
        <span className={styles.oneLine}>{actorText(i.actor)}</span>
      ),
  },
  {
    key: 'action',
    header: 'Hành động',
    width: 'var(--log-action-width)',
    cell: (i) => <TextCell>{actionText(i)}</TextCell>,
  },
  {
    key: 'target',
    header: 'Đối tượng',
    width: 'var(--log-target-width)',
    cell: (i) => <TargetCell item={i} />,
  },
  {
    key: 'case',
    header: 'Việc',
    width: 64,
    cell: (i) =>
      i.case_no === null ? (
        <None />
      ) : (
        <Link to={`/reports/${i.case_no}`} className={styles.caseLink}>
          #{i.case_no}
        </Link>
      ),
  },
  {
    key: 'reason',
    header: 'Lý do',
    width: 152,
    hideNarrow: true,
    cell: (i) =>
      i.reason ? <TextCell>{REASON_LABEL[i.reason]}</TextCell> : <None />,
  },
  {
    key: 'note',
    header: 'Ghi chú nội bộ',
    hideNarrow: true,
    cell: (i) => (i.note ? <TextCell secondary>{i.note}</TextCell> : <None />),
  },
];

// `Log/detail`: four fixed lines; an empty one reads "–" (spec W3 › S-ADM-LOG-01).
export function AuditDetail({ item }: { item: AdminAuditItem }) {
  const detail = detailText(item);
  const fact = (label: string, value: React.ReactNode) => (
    <div className={styles.fact}>
      <dt className={styles.factLabel}>{label}</dt>
      <dd className={styles.factValue}>{value ?? <None />}</dd>
    </div>
  );
  return (
    <dl className={styles.facts}>
      {fact('Chi tiết', detail)}
      {fact('Lý do', item.reason ? REASON_LABEL[item.reason] : null)}
      {fact('Lời nhắn', item.message ? `“${item.message}”` : null)}
      {fact('Ghi chú', item.note ? <NoteText note={item.note} /> : null)}
    </dl>
  );
}

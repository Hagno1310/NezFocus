import type { AdminReportDetail } from '@nezfocus/shared';
import {
  Ban,
  ChevronRight,
  CircleCheck,
  Clock,
  History,
  Lock,
  LogOut,
  MessageSquare,
  Pencil,
  Trash2,
  UserX,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { formatDateTimeCell } from '../../../shared/format/date';
import { Avatar } from '../../../shared/ui/Avatar';
import styles from './CasePage.module.css';

type Line = {
  icon: LucideIcon;
  tone?: 'warning' | 'danger';
  text: string;
  extra?: ReactNode;
};

// C-49 SubjectCard · message: who wrote it and how things stand now, top of the Decision panel.
export function subjectLines(d: AdminReportDetail, now: number): Line[] {
  const lines: Line[] = [];
  const c = d.current;
  if (c.kind === 'message')
    lines.push(
      !c.exists
        ? { icon: Trash2, text: 'Tin đã bị xóa' }
        : c.edited_at
          ? { icon: Pencil, text: 'Tin đã được sửa sau khi báo cáo' }
          : {
              icon: MessageSquare,
              text:
                d.place.kind === 'dm'
                  ? 'Tin vẫn còn trong tin nhắn riêng'
                  : 'Tin vẫn còn trong kênh',
            },
    );

  const a = d.subject_account;
  const lock = a?.suspension;
  if (!a || a.status === 'deleted')
    lines.push({ icon: UserX, text: 'Tài khoản đã bị xóa' });
  else if (a.status === 'pending_deletion')
    lines.push({ icon: Clock, text: 'Tài khoản chờ xóa' });
  else if (lock && lock.until === null)
    lines.push({ icon: Ban, tone: 'danger', text: 'Bị khóa vĩnh viễn' });
  else if (lock?.until && new Date(lock.until).getTime() > now)
    lines.push({
      icon: Lock,
      tone: 'warning',
      text: `Đang bị khóa tới ${formatDateTimeCell(lock.until)}`,
    });
  else lines.push({ icon: CircleCheck, text: 'Tài khoản đang hoạt động' });

  if (d.place.kind === 'channel' && d.subject_membership) {
    const server = d.place.server_name;
    lines.push(
      d.subject_membership === 'member'
        ? { icon: Users, text: `Vẫn ở ${server}` }
        : d.subject_membership === 'left'
          ? { icon: LogOut, text: `Đã rời ${server}` }
          : { icon: Ban, text: `Đã bị cấm khỏi ${server}` },
    );
  }

  if (a && a.status !== 'deleted') {
    const n = a.history.length;
    lines.push({
      icon: History,
      text: n ? `Bị admin xử lý ${n} lần` : 'Chưa từng bị admin xử lý',
    });
  }
  return lines;
}

export function SubjectCard({
  detail,
  now,
  history,
}: {
  detail: AdminReportDetail;
  now: number;
  // "Xem ›" of the history line (C-56 HistoryPopover, P4-A4.5 #179).
  history?: ReactNode;
}) {
  const account = detail.subject_account;
  const gone = !account || account.status === 'deleted' || !account.username;
  const head = (
    <>
      <Avatar name={gone ? null : account.username} size={40} />
      <span className={styles.subjectName}>
        {gone ? 'Tài khoản đã bị xóa' : account.username}
      </span>
    </>
  );
  const lines = subjectLines(detail, now);
  return (
    <section className={styles.subject} aria-labelledby="subject-title">
      <h2 id="subject-title" className={styles.srOnly}>
        Người bị báo cáo
      </h2>
      {gone ? (
        <div className={styles.subjectHead}>{head}</div>
      ) : (
        <Link to={`/users/${account.id}`} className={styles.subjectHead}>
          {head}
          <ChevronRight size={18} aria-hidden className={styles.chevron} />
        </Link>
      )}
      <ul className={styles.subjectLines}>
        {lines.map((line, i) => (
          <li key={line.text} className={styles.subjectLine}>
            <line.icon
              size={16}
              aria-hidden
              className={line.tone ? styles[line.tone] : styles.secondary}
            />
            <span>{line.text}</span>
            {i === lines.length - 1 && line.icon === History && history}
          </li>
        ))}
      </ul>
    </section>
  );
}

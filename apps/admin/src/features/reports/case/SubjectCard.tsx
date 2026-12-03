import type { AdminReportDetail } from '@nezfocus/shared';
import {
  Ban,
  ChevronRight,
  CircleCheck,
  Clock,
  Crown,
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
import type { ReactNode, Ref } from 'react';
import { Link } from 'react-router';
import { formatDateTimeCell } from '../../../shared/format/date';
import { formatCount } from '../../../shared/format/number';
import { Avatar, ServerIcon } from '../../../shared/ui/Avatar';
import styles from './CasePage.module.css';

type Line = {
  icon: LucideIcon;
  tone?: 'warning' | 'danger';
  text: string;
  history?: true; // gets the "Xem ›" of C-56
};

function serverLines(d: AdminReportDetail): Line[] {
  const c = d.current;
  if (c.kind !== 'server') return [];
  const lines: Line[] = [];
  // #34 C9: the "changed" line always comes first.
  if (c.changed)
    lines.push({ icon: Pencil, text: 'Server đã đổi sau khi báo cáo' });
  lines.push({
    icon: Users,
    text: `${formatCount(c.server.member_count)} thành viên`,
  });
  if (c.owner?.username)
    lines.push({ icon: Crown, text: `Owner: ${c.owner.username}` });
  lines.push(
    c.removed_at
      ? {
          icon: Ban,
          tone: 'danger',
          text: `Đã bị gỡ lúc ${formatDateTimeCell(c.removed_at)}`,
        }
      : { icon: History, text: 'Chưa từng bị gỡ' },
  );
  if (c.deleted_at)
    lines.push({
      icon: Trash2,
      text: `Owner đã xóa server lúc ${formatDateTimeCell(c.deleted_at)}`,
    });
  return lines;
}

// C-49 SubjectCard: who or what was reported and how things stand now, top of the Decision panel.
export function subjectLines(d: AdminReportDetail, now: number): Line[] {
  const c = d.current;
  if (c.kind === 'server') return serverLines(d);
  const lines: Line[] = [];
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
  if (c.kind === 'user' && c.changed)
    lines.push({ icon: Pencil, text: 'Hồ sơ đã đổi sau khi báo cáo' });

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
    lines.push(
      n
        ? { icon: History, text: `Bị admin xử lý ${n} lần`, history: true }
        : { icon: History, text: 'Chưa từng bị admin xử lý' },
    );
  }
  return lines;
}

function Head({ detail }: { detail: AdminReportDetail }) {
  const c = detail.current;
  if (c.kind === 'server') {
    const to =
      detail.place.kind === 'server'
        ? `/servers/${detail.place.server_id}`
        : null;
    const head = (
      <>
        <ServerIcon name={c.server.name} size={40} src={c.server.icon_url} />
        <span className={styles.subjectTitle}>
          <span className={styles.subjectName}>{c.server.name}</span>
          <span className={styles.subjectSide}>Server</span>
        </span>
      </>
    );
    return to ? (
      <Link to={to} className={styles.subjectHead}>
        {head}
        <ChevronRight size={18} aria-hidden className={styles.chevron} />
      </Link>
    ) : (
      <div className={styles.subjectHead}>{head}</div>
    );
  }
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
  return gone ? (
    <div className={styles.subjectHead}>{head}</div>
  ) : (
    <Link to={`/users/${account.id}`} className={styles.subjectHead}>
      {head}
      <ChevronRight size={18} aria-hidden className={styles.chevron} />
    </Link>
  );
}

export function SubjectCard({
  detail,
  now,
  history,
  cardRef,
}: {
  detail: AdminReportDetail;
  now: number;
  history?: ReactNode; // "Xem ›" of the history line (C-56 HistoryPopover)
  cardRef?: Ref<HTMLElement>;
}) {
  const lines = subjectLines(detail, now);
  return (
    <section
      ref={cardRef}
      className={styles.subject}
      aria-labelledby="subject-title"
    >
      <h2 id="subject-title" className={styles.srOnly}>
        {detail.target_type === 'server'
          ? 'Server bị báo cáo'
          : 'Người bị báo cáo'}
      </h2>
      <Head detail={detail} />
      <ul className={styles.subjectLines}>
        {lines.map((line) => (
          <li key={line.text} className={styles.subjectLine}>
            <line.icon
              size={16}
              aria-hidden
              className={line.tone ? styles[line.tone] : styles.secondary}
            />
            <span>{line.text}</span>
            {line.history && history}
          </li>
        ))}
      </ul>
    </section>
  );
}

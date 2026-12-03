import type {
  AdminReportDetail,
  AvatarUrls,
  EvidenceMessage,
  ReportEvidence,
} from '@nezfocus/shared';
import { Camera, Eye, Flag, Pencil, Trash2 } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { API_BASE } from '../../../data/api/client';
import {
  changedParts,
  hasCurrentView,
  messageExists,
} from '../../../domain/reports/caseText';
import {
  formatDateTimeCell,
  formatDateTimeText,
  formatTime,
} from '../../../shared/format/date';
import { formatCount } from '../../../shared/format/number';
import { Avatar, ServerIcon } from '../../../shared/ui/Avatar';
import { SegmentFilter } from '../../../shared/ui/inputs/SegmentFilter';
import styles from './EvidenceFrame.module.css';

type MessageEvidence = Extract<ReportEvidence, { kind: 'message' }>;

// C-48: 5 before + the message + 5 after; fewer means the snapshot is `short` (no scrolling).
const FULL = 11;

const nameOf = (m: EvidenceMessage) =>
  m.author.display_name ?? m.author.username ?? 'Tài khoản đã bị xóa';

// The line under "Bằng chứng" (spec W1 › Khối bằng chứng).
export function evidenceNote(e: ReportEvidence): string {
  switch (e.kind) {
    case 'message':
      return e.messages.length < FULL
        ? 'Đoạn chat lúc báo cáo, không đổi dù tin bị sửa hay xóa sau đó.' // #34 C10
        : '5 tin trước và 5 tin sau tin bị báo cáo, không đổi dù tin bị sửa hay xóa sau đó. Cuộn trong khung để xem cả đoạn.';
    case 'user':
      return 'Ảnh chụp hồ sơ lúc báo cáo, không đổi dù hồ sơ được sửa sau đó.';
    case 'server':
      return 'Ảnh chụp server lúc báo cáo, không đổi dù server được sửa sau đó.';
  }
}

const CAPTION = {
  message: 'Ảnh chụp lúc báo cáo',
  user: 'Ảnh chụp hồ sơ lúc báo cáo',
  server: 'Ảnh chụp server lúc báo cáo',
} as const;

const VIEWS = [
  { value: 'then', label: 'Lúc báo cáo' },
  { value: 'now', label: 'Hiện tại' },
];

// C-48 EvidenceFrame: the snapshot taken with the first report; once the subject changed, a
// switch shows it as it is now, in place (the panel does not change).
export function EvidenceFrame({ detail }: { detail: AdminReportDetail }) {
  const [view, setView] = useState('then');
  const canSwitch = hasCurrentView(detail);
  const showNow = canSwitch && view === 'now';
  const e = detail.evidence;
  const c = detail.current;

  return (
    <div className={styles.evidence}>
      <div className={styles.captionRow}>
        <p className={styles.caption}>
          {showNow ? (
            <>
              <Eye size={16} aria-hidden />
              Bản hiện tại
            </>
          ) : (
            <>
              <Camera size={16} aria-hidden />
              {CAPTION[e.kind]}, {formatDateTimeText(e.taken_at)}
            </>
          )}
        </p>
        {canSwitch && (
          <SegmentFilter
            label="Xem bằng chứng"
            options={VIEWS}
            value={view}
            onChange={setView}
            size={28}
          />
        )}
      </div>
      {canSwitch && (
        <p className={styles.caption}>
          <Pencil size={16} aria-hidden />
          {c.kind === 'message' && c.edited_at
            ? `Tin đã được sửa lúc ${formatDateTimeCell(c.edited_at)}`
            : `Đã đổi sau khi báo cáo: ${changedParts(detail).join(', ')}`}
        </p>
      )}

      {e.kind === 'message' && (
        <MessageFrame
          evidence={e}
          currentText={
            showNow && c.kind === 'message' ? (c.content ?? '') : undefined
          }
        />
      )}
      {e.kind === 'user' && (
        <ProfileCard user={showNow && c.kind === 'user' ? c.user : e.user} />
      )}
      {e.kind === 'server' && (
        <ServerCard
          server={showNow && c.kind === 'server' ? c.server : e.server}
        />
      )}

      {e.kind === 'message' && !messageExists(detail) && (
        <p className={styles.caption}>
          <Trash2 size={16} aria-hidden />
          Tin đã bị xóa khỏi kênh
        </p>
      )}
    </div>
  );
}

// `message`: the chat, not clickable but for images (a new tab through the admin's image route,
// which still answers after a delete); opens with the reported message in the middle. Seen
// "now", only the reported bubble's text changes.
function MessageFrame({
  evidence,
  currentText,
}: {
  evidence: MessageEvidence;
  currentText?: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const short = evidence.messages.length < FULL;

  useLayoutEffect(() => {
    const box = scroller.current;
    const marked = box?.querySelector<HTMLElement>('[data-reported]');
    if (!box || !marked || short) return;
    box.scrollTop =
      marked.offsetTop - box.clientHeight / 2 + marked.offsetHeight / 2;
  }, [evidence, short]);

  return (
    <div
      ref={scroller}
      className={short ? `${styles.frame} ${styles.short}` : styles.frame}
      aria-label="Ảnh chụp đoạn chat lúc báo cáo"
      role="region"
      tabIndex={short ? undefined : 0}
    >
      {evidence.messages.map((m) => (
        <Bubble
          key={m.id}
          message={
            m.reported && currentText !== undefined
              ? { ...m, content: currentText, attachments: [] }
              : m
          }
        />
      ))}
    </div>
  );
}

function Bubble({ message: m }: { message: EvidenceMessage }) {
  const name = m.author.username === null ? null : nameOf(m);
  return (
    <div
      className={
        m.reported ? `${styles.bubble} ${styles.reported}` : styles.bubble
      }
      data-reported={m.reported || undefined}
    >
      {m.reported && (
        <span className={styles.flag}>
          <Flag size={14} aria-hidden />
          Tin bị báo cáo
        </span>
      )}
      <div className={styles.row}>
        <Avatar name={name} size={40} />
        <div className={styles.body}>
          <p className={styles.head}>
            <span className={styles.name}>{nameOf(m)}</span>
            <span className={styles.time}>{formatTime(m.created_at)}</span>
          </p>
          {m.content && <p className={styles.text}>{m.content}</p>}
          {m.attachments.length > 0 && (
            <div className={styles.images}>
              {m.attachments.map((a) => (
                <a
                  key={a.id}
                  href={API_BASE + a.url}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.image}
                >
                  <img
                    src={API_BASE + a.thumbnail_url}
                    alt="Ảnh trong tin nhắn"
                    width={a.width ?? undefined}
                    height={a.height ?? undefined}
                  />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// `profile`: banner, avatar 56, display name, username, bio.
function ProfileCard({
  user,
}: {
  user: {
    username: string | null;
    display_name: string | null;
    avatar: AvatarUrls | null;
    bio: string | null;
  };
}) {
  const name = user.display_name ?? user.username;
  return (
    <div className={styles.card}>
      <div className={styles.banner} />
      <div className={styles.profile}>
        <span className={styles.profileAvatar}>
          <Avatar name={name} size={56} src={user.avatar?.['256']} />
        </span>
        <p className={styles.displayName}>{name ?? 'Tài khoản đã bị xóa'}</p>
        {user.username && <p className={styles.username}>{user.username}</p>}
        {user.bio && <p className={styles.text}>{user.bio}</p>}
      </div>
    </div>
  );
}

// `server`: icon 56, name, "41 thành viên".
function ServerCard({
  server,
}: {
  server: { name: string; icon_url: string | null; member_count: number };
}) {
  return (
    <div className={`${styles.card} ${styles.serverCard}`}>
      <ServerIcon name={server.name} size={56} src={server.icon_url} />
      <div className={styles.body}>
        <p className={styles.serverName}>{server.name}</p>
        <p className={styles.username}>
          {formatCount(server.member_count)} thành viên
        </p>
      </div>
    </div>
  );
}

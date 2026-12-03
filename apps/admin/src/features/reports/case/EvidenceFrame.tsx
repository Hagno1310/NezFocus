import type { EvidenceMessage, ReportEvidence } from '@nezfocus/shared';
import { Camera, Flag, Trash2 } from 'lucide-react';
import { useLayoutEffect, useRef } from 'react';
import { API_BASE } from '../../../data/api/client';
import { formatDateTimeText, formatTime } from '../../../shared/format/date';
import { Avatar } from '../../../shared/ui/Avatar';
import styles from './EvidenceFrame.module.css';

type MessageEvidence = Extract<ReportEvidence, { kind: 'message' }>;

// C-48: 5 before + the message + 5 after; fewer means the snapshot is `short` (no scrolling).
const FULL = 11;

const nameOf = (m: EvidenceMessage) =>
  m.author.display_name ?? m.author.username ?? 'Tài khoản đã bị xóa';

export const evidenceNote = (e: MessageEvidence) =>
  e.messages.length < FULL
    ? 'Đoạn chat lúc báo cáo, không đổi dù tin bị sửa hay xóa sau đó.' // #34 C10
    : '5 tin trước và 5 tin sau tin bị báo cáo, không đổi dù tin bị sửa hay xóa sau đó. Cuộn trong khung để xem cả đoạn.';

// C-48 EvidenceFrame · message: the chat as it was when reported, not clickable but for images
// (a new tab through the admin's image route, which still answers after a delete);
// opens with the reported message in the middle. `deleted`: "Tin đã bị xóa khỏi kênh" under it
// (#34 C6).
export function MessageEvidenceFrame({
  evidence,
  deleted,
}: {
  evidence: MessageEvidence;
  deleted: boolean;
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
    <div className={styles.evidence}>
      <p className={styles.caption}>
        <Camera size={16} aria-hidden />
        Ảnh chụp lúc báo cáo, {formatDateTimeText(evidence.taken_at)}
      </p>
      <div
        ref={scroller}
        className={short ? `${styles.frame} ${styles.short}` : styles.frame}
        aria-label="Ảnh chụp đoạn chat lúc báo cáo"
        role="region"
        tabIndex={short ? undefined : 0}
      >
        {evidence.messages.map((m) => (
          <Bubble key={m.id} message={m} />
        ))}
      </div>
      {deleted && (
        <p className={styles.after}>
          <Trash2 size={16} aria-hidden />
          Tin đã bị xóa khỏi kênh
        </p>
      )}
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

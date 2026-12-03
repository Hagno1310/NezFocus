import type { AdminHistoryItem, AdminSubjectAccount } from '@nezfocus/shared';
import { ChevronRight } from 'lucide-react';
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router';
import { historyTitle } from '../../../domain/reports/caseText';
import { REASON_LABEL } from '../../../domain/reports/reportText';
import { formatDateTimeCell } from '../../../shared/format/date';
import styles from './HistoryPopover.module.css';
import { NoteText, type LeaveGuard } from './NoteText';

const WIDTH = 360;
const MAX_HEIGHT = 420;

// C-56 HistoryItem: the action, then always the same six rows ("–" when empty). W2 (#180) lists
// these in the user page's "Lịch sử xử lý".
export function HistoryItem({
  item,
  onLeave,
  title = historyTitle(item),
}: {
  item: AdminHistoryItem;
  onLeave?: LeaveGuard;
  title?: string; // W2 names the server: "Gỡ server Chợ tài liệu K22"
}) {
  return (
    <div className={styles.item}>
      <p className={styles.itemTitle}>{title}</p>
      <dl className={styles.rows}>
        <Row label="Lúc">
          <span className={styles.mono}>{formatDateTimeCell(item.at)}</span>
        </Row>
        <Row label="Admin">{item.admin?.name}</Row>
        <Row label="Việc">
          {item.case_no ? (
            <Link
              to={`/reports/${item.case_no}`}
              className={styles.link}
              onClick={(e) => onLeave?.(`/reports/${item.case_no}`, e)}
            >
              #{item.case_no}
            </Link>
          ) : (
            <span className={styles.secondary}>
              {item.action === 'SERVER_REMOVE'
                ? 'Từ trang server'
                : 'Từ trang người dùng'}
            </span>
          )}
        </Row>
        <Row label="Lý do">{item.reason && REASON_LABEL[item.reason]}</Row>
        <Row label="Lời nhắn">{item.message && `“${item.message}”`}</Row>
        <Row label="Ghi chú">
          {item.note && <NoteText note={item.note} onLeave={onLeave} />}
        </Row>
      </dl>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.row}>
      <dt>{label}</dt>
      <dd>{children || <span className={styles.none}>–</span>}</dd>
    </div>
  );
}

// C-56 HistoryPopover: a non-modal dialog under "Bị admin xử lý {n} lần", its right edge on the
// card's. It lives outside the panel's scrolling area (a portal), so nothing clips it; the panel
// keeps its choice and text. Esc, a click outside or "Xem" again closes it.
export function HistoryPopover({
  account,
  anchor,
  card,
  onClose,
  onLeave,
}: {
  account: AdminSubjectAccount;
  anchor: RefObject<HTMLElement | null>; // the "Xem" button
  card: RefObject<HTMLElement | null>;
  onClose: () => void;
  onLeave?: LeaveGuard;
}) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);

  // Placed on the DOM node before paint: below the line unless there is clearly more room above.
  useLayoutEffect(() => {
    const line = anchor.current?.getBoundingClientRect();
    const edge = card.current?.getBoundingClientRect();
    const el = box.current;
    if (!line || !edge || !el) return;
    const below = window.innerHeight - line.bottom;
    const up = line.top > below * 1.5;
    const room = (up ? line.top : below) - 16;
    const place: CSSProperties = {
      width: `${WIDTH}px`,
      left: `${Math.max(8, edge.right - WIDTH)}px`,
      maxHeight: `${Math.min(MAX_HEIGHT, room)}px`,
      ...(up
        ? { bottom: `${window.innerHeight - line.top + 4}px` }
        : { top: `${line.bottom + 4}px` }),
      visibility: 'visible',
    };
    Object.assign(el.style, place);
    el.focus();
  }, [anchor, card]);

  useEffect(() => {
    const away = (e: PointerEvent) => {
      const target = e.target as Node;
      if (box.current?.contains(target) || anchor.current?.contains(target))
        return;
      onClose();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      onClose();
      anchor.current?.focus();
    };
    // Fixed to the window, so it would float off its line once the panel scrolls.
    const moved = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) onClose();
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', escape);
    window.addEventListener('scroll', moved, true);
    window.addEventListener('resize', moved);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', escape);
      window.removeEventListener('scroll', moved, true);
      window.removeEventListener('resize', moved);
    };
  }, [anchor, onClose]);

  const name = account.username ?? 'tài khoản đã bị xóa';
  return createPortal(
    <div
      ref={box}
      role="dialog"
      aria-labelledby={`${id}-title`}
      tabIndex={-1}
      className={styles.popover}
    >
      <div className={styles.head}>
        <p id={`${id}-title`} className={styles.title}>
          Lịch sử xử lý của {name}
        </p>
        <p className={styles.sub}>Chỉ tính các lần admin xử lý.</p>
      </div>
      <div className={styles.list}>
        {account.history.map((item) => (
          <HistoryItem key={item.id} item={item} onLeave={onLeave} />
        ))}
      </div>
      <Link
        to={`/users/${account.id}`}
        className={`${styles.link} ${styles.foot}`}
        onClick={(e) => onLeave?.(`/users/${account.id}`, e)}
      >
        Mở trang người dùng
        <ChevronRight size={14} aria-hidden />
      </Link>
    </div>,
    document.body,
  );
}

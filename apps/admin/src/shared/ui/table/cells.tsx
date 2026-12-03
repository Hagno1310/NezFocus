import {
  Ban,
  CircleCheck,
  CircleDashed,
  Clock,
  ClockAlert,
  Lock,
  Shield,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { formatCount } from '../../format/number';
import styles from './DataTable.module.css';

// C-43 cell kinds.

const initial = (name: string) =>
  [...name.trim()][0]?.toLocaleUpperCase('vi') ?? '?';

// `Cell · person`: avatar 28 + username `body-sm` 500 (W1: no display name).
export function PersonCell({ name }: { name: string }) {
  return (
    <span className={styles.person}>
      <span className={styles.avatar} aria-hidden>
        {initial(name)}
      </span>
      <span className={styles.truncate}>{name}</span>
    </span>
  );
}

// `Cell · text`: one line cut with "…"; `secondary` for side columns such as email;
// `wrap` for the reason / result columns of detail pages (two lines, not cut).
export function TextCell({
  children,
  secondary = false,
  wrap = false,
}: {
  children: ReactNode;
  secondary?: boolean;
  wrap?: boolean;
}) {
  return (
    <span
      className={[
        wrap ? styles.twoLines : styles.truncate,
        secondary && styles.secondary,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </span>
  );
}

// `Cell · mono`: dates, times, case codes ("#57").
export function MonoCell({ children }: { children: ReactNode }) {
  return <span className={styles.mono}>{children}</span>;
}

// `Cell · number`: Unbounded, right-aligned; 0 shows "–", read "không có".
export function NumberCell({ value }: { value: number }) {
  return value === 0 ? (
    <span className={styles.none} aria-label="không có">
      –
    </span>
  ) : (
    <span className={styles.number}>{formatCount(value)}</span>
  );
}

type Tone = 'secondary' | 'tertiary' | 'warning' | 'danger' | 'success';

// C-43 `Cell/status` as drawn on the board: one icon and colour per state, so pages agree.
export const STATUS = {
  suspended: { icon: Lock, tone: 'warning' }, // "Bị khóa tới 25/10/2026"
  banned: { icon: Ban, tone: 'danger' }, // "Bị khóa vĩnh viễn"
  pendingDeletion: { icon: Clock, tone: 'tertiary' }, // "Chờ xóa tới 30/10/2026"
  waiting: { icon: CircleDashed, tone: 'secondary' }, // "Đang chờ"
  overdue: { icon: ClockAlert, tone: 'warning' }, // "Quá 24 giờ"
  handled: { icon: CircleCheck, tone: 'success' }, // "Đã xử lý"
  adminOnly: { icon: Shield, tone: 'secondary' }, // "Chỉ admin"
  moderated: { icon: Users, tone: 'secondary' }, // "Có người quản lý server"
} as const satisfies Record<string, { icon: LucideIcon; tone: Tone }>;

// `Cell · status`: a coloured icon 16 + `text-secondary`; the normal state ("Hoạt động") is the
// same text without an icon.
export function StatusCell({
  kind,
  children,
}: {
  kind?: keyof typeof STATUS;
  children: ReactNode;
}) {
  if (!kind) return <span className={styles.secondary}>{children}</span>;
  const { icon: Icon, tone } = STATUS[kind];
  return (
    <span className={styles.status}>
      <Icon size={16} aria-hidden className={styles[`tone-${tone}`]} />
      <span className={styles.secondary}>{children}</span>
    </span>
  );
}

// `Cell · object` (W1): type icon 16 `text-secondary` + `body-sm` 500.
export function ObjectCell({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <span className={styles.object}>
      <Icon size={16} aria-hidden className={styles.secondary} />
      <span className={styles.truncate}>{children}</span>
    </span>
  );
}

// `Cell · two-line` (W1): main line + optional side line.
export function TwoLineCell({
  main,
  side,
}: {
  main: ReactNode;
  side?: ReactNode;
}) {
  return (
    <span className={styles.twoLine}>
      <span className={styles.truncate}>{main}</span>
      {side && (
        <span className={`${styles.truncate} ${styles.secondary}`}>{side}</span>
      )}
    </span>
  );
}

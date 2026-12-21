import { User } from 'lucide-react';
import { API_BASE } from '../../data/api/client';
import styles from './Avatar.module.css';

// SRS 5.3 Upload: avatar / server icon URLs are paths relative to /api/v1 (`/media/…`); as is, the
// browser asks the admin host itself and gets the SPA page back instead of the picture.
export const mediaSrc = (src: string) =>
  src.startsWith('/') && !src.startsWith(`${API_BASE}/`) ? API_BASE + src : src;

const initial = (name: string) =>
  [...name.trim()][0]?.toLocaleUpperCase('vi') ?? '?';

// A letter in a `surface-3` circle (W1 frames), or the picture when there is one; `name` null =
// a deleted account (C-49 `deleted`).
export function Avatar({
  name,
  size,
  src,
}: {
  name: string | null;
  size: 24 | 40 | 48 | 56;
  src?: string | null;
}) {
  if (src)
    return (
      <img
        src={mediaSrc(src)}
        alt=""
        width={size}
        height={size}
        className={styles.avatar}
      />
    );
  return (
    <span
      className={styles.avatar}
      style={{ width: size, height: size }}
      data-size={size}
      aria-hidden
    >
      {name === null ? <User size={size / 2} /> : initial(name)}
    </span>
  );
}

// "Chợ tài liệu K22" → "CT" (frames WFdzd, pSPmP).
const serverLetters = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => [...w][0]?.toLocaleUpperCase('vi') ?? '')
    .join('');

export function ServerIcon({
  name,
  size,
  src,
}: {
  name: string;
  size: 24 | 28 | 40 | 56; // 28: S-ADM-SRV-01 rows
  src?: string | null;
}) {
  const className = `${styles.avatar} ${styles.server}`;
  if (src)
    return (
      <img
        src={mediaSrc(src)}
        alt=""
        width={size}
        height={size}
        className={className}
      />
    );
  return (
    <span
      className={className}
      style={{ width: size, height: size }}
      data-size={size === 56 ? 40 : 24}
      aria-hidden
    >
      {serverLetters(name)}
    </span>
  );
}

import { addDays, type InboxItem } from '@nezfocus/shared';
import { localTime } from '../study/stats';

export type InboxGroup = 'today' | 'yesterday' | 'earlier';
export type InboxRow =
  | { kind: 'group'; key: string; group: InboxGroup }
  | {
      kind: 'item';
      key: string;
      item: InboxItem;
      time: string;
      // Older missed calls merged into this row.
      also: InboxItem[];
    };

const dmy = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;

// Time of an item: "HH:mm" for today and yesterday, otherwise with the date.
export function sentAt(iso: string, now: Date, timeZone: string) {
  const at = localTime(iso, timeZone);
  const today = localTime(now.toISOString(), timeZone).date;
  if (at.date === today || at.date === addDays(today, -1)) return at.time;
  return absoluteDate(iso, now, timeZone);
}

export function groupOf(iso: string, now: Date, timeZone: string): InboxGroup {
  const at = localTime(iso, timeZone).date;
  const today = localTime(now.toISOString(), timeZone).date;
  return at === today
    ? 'today'
    : at === addDays(today, -1)
      ? 'yesterday'
      : 'earlier';
}

// Back-to-back missed calls from the same person merge into one row.
const sameMissedCall = (a: InboxItem, b: InboxItem) =>
  a.type === 'missed_call' &&
  b.type === 'missed_call' &&
  a.data.actor_id === b.data.actor_id &&
  a.data.has_video === b.data.has_video;

// Newest first, with HÔM NAY / HÔM QUA / TRƯỚC ĐÓ headers in the user's time zone.
export function inboxRows(items: InboxItem[], now: Date, timeZone: string) {
  const rows: InboxRow[] = [];
  let last: InboxGroup | null = null;
  for (const item of items) {
    const group = groupOf(item.created_at, now, timeZone);
    const prev = rows[rows.length - 1];
    if (
      group === last &&
      prev?.kind === 'item' &&
      sameMissedCall(prev.item, item)
    ) {
      prev.also.push(item);
      continue;
    }
    if (group !== last) rows.push({ kind: 'group', key: `g-${group}`, group });
    last = group;
    rows.push({
      kind: 'item',
      key: item.id,
      item,
      time: sentAt(item.created_at, now, timeZone),
      also: [],
    });
  }
  return rows;
}

// Spec 06 › Dữ liệu nhất quán: the badge counts unread rows, so unread calls merged into a row
// that is already unread don't count again.
export function unreadRows(
  unreadItems: number,
  items: InboxItem[],
  now: Date,
  timeZone: string,
) {
  let merged = 0;
  for (const row of inboxRows(items, now, timeZone)) {
    if (row.kind !== 'item') continue;
    const n = [row.item, ...row.also].filter((i) => !i.read).length;
    if (n > 1) merged += n - 1;
  }
  return Math.max(0, unreadItems - merged);
}

// Spec 06 › Ngày giờ trong nội dung: "18/10 · 21:00", "05/01/2027 · 09:00" (another year).
export function absoluteDate(iso: string, now: Date, timeZone: string) {
  const at = localTime(iso, timeZone);
  const year = localTime(now.toISOString(), timeZone).date.slice(0, 4);
  const day =
    at.date.slice(0, 4) === year
      ? dmy(at.date)
      : `${dmy(at.date)}/${at.date.slice(0, 4)}`;
  return `${day} · ${at.time}`;
}

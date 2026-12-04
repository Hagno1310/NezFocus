import { addDays, type InboxItem } from '@nezfocus/shared';
import { localTime } from '../study/stats';

export type InboxGroup = 'today' | 'yesterday' | 'earlier';
export type InboxRow =
  | { kind: 'group'; key: string; group: InboxGroup }
  | { kind: 'item'; key: string; item: InboxItem; time: string };

const dmy = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;

// Spec 06 › Thời gian: today and yesterday "HH:mm", earlier "dd/MM", another year "dd/MM/yyyy".
export function sentAt(iso: string, now: Date, timeZone: string) {
  const at = localTime(iso, timeZone);
  const today = localTime(now.toISOString(), timeZone).date;
  if (at.date === today || at.date === addDays(today, -1)) return at.time;
  return at.date.slice(0, 4) === today.slice(0, 4)
    ? dmy(at.date)
    : `${dmy(at.date)}/${at.date.slice(0, 4)}`;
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

// Newest first, with HÔM NAY / HÔM QUA / TRƯỚC ĐÓ headers in the user's time zone.
export function inboxRows(items: InboxItem[], now: Date, timeZone: string) {
  const rows: InboxRow[] = [];
  let last: InboxGroup | null = null;
  for (const item of items) {
    const group = groupOf(item.created_at, now, timeZone);
    if (group !== last) rows.push({ kind: 'group', key: `g-${group}`, group });
    last = group;
    rows.push({
      kind: 'item',
      key: item.id,
      item,
      time: sentAt(item.created_at, now, timeZone),
    });
  }
  return rows;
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

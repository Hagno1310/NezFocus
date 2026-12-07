import type { InboxItem } from '@nezfocus/shared';
import { describe, expect, it } from 'vitest';
import { absoluteDate, inboxRows, sentAt, unreadRows } from './inboxRows';

const TZ = 'Asia/Ho_Chi_Minh';
const at = (local: string) => new Date(`${local}+07:00`).toISOString();
const NOW = new Date(at('2026-10-18T20:12:00')); // spec 06: Chủ Nhật 18/10/2026 20:12

describe('inbox times (spec 06 › Thời gian)', () => {
  it('today and yesterday HH:mm, earlier dd/MM · HH:mm, another year with the year', () => {
    expect(sentAt(at('2026-10-18T20:10:00'), NOW, TZ)).toBe('20:10');
    expect(sentAt(at('2026-10-17T21:40:00'), NOW, TZ)).toBe('21:40');
    expect(sentAt(at('2026-10-16T21:59:00'), NOW, TZ)).toBe('16/10 · 21:59');
    expect(sentAt(at('2025-12-28T09:00:00'), NOW, TZ)).toBe(
      '28/12/2025 · 09:00',
    );
  });

  it('groups HÔM NAY / HÔM QUA / TRƯỚC ĐÓ in the user time zone; past midnight they move', () => {
    const item = (id: string, local: string) =>
      ({ id, created_at: at(local) }) as InboxItem;
    const items = [
      item('3', '2026-10-18T19:00:00'),
      item('2', '2026-10-17T23:00:00'),
      item('1', '2026-10-16T15:40:00'),
    ];
    const shape = (now: Date) =>
      inboxRows(items, now, TZ).map((r) =>
        r.kind === 'group' ? r.group : r.time,
      );
    expect(shape(NOW)).toEqual([
      'today',
      '19:00',
      'yesterday',
      '23:00',
      'earlier',
      '16/10 · 15:40',
    ]);
    expect(shape(new Date(at('2026-10-19T00:00:00')))).toEqual([
      'yesterday',
      '19:00',
      'earlier',
      '17/10 · 23:00',
      '16/10 · 15:40',
    ]);
  });

  it('folds back-to-back missed calls from one person, of one kind, in one day group', () => {
    const call = (id: string, local: string, actor: string, video = false) =>
      ({
        id,
        type: 'missed_call',
        created_at: at(local),
        data: { actor_id: actor, has_video: video },
      }) as unknown as InboxItem;
    const rows = inboxRows(
      [
        call('6', '2026-10-18T19:03:00', 'binh'),
        call('5', '2026-10-18T19:02:00', 'binh'),
        call('4', '2026-10-18T19:01:00', 'binh'),
        call('3', '2026-10-18T19:00:00', 'binh', true),
        call('2', '2026-10-18T18:00:00', 'chi'),
        call('1', '2026-10-17T18:00:00', 'chi'),
      ],
      NOW,
      TZ,
    );
    expect(
      rows.map((r) =>
        r.kind === 'group' ? r.group : `${r.key}+${r.also.length}`,
      ),
    ).toEqual(['today', '6+2', '3+0', '2+0', 'yesterday', '1+0']);
  });

  it('the badge counts unread rows: a merged row with 2 unread calls counts once', () => {
    const call = (id: string, local: string, read: boolean) =>
      ({
        id,
        type: 'missed_call',
        read,
        created_at: at(local),
        data: { actor_id: 'binh', has_video: false },
      }) as unknown as InboxItem;
    const items = [
      call('3', '2026-10-18T19:02:00', false),
      call('2', '2026-10-18T19:01:00', true),
      call('1', '2026-10-18T19:00:00', false),
    ];
    // 2 unread task reminders on a later page + the 2 unread calls above
    expect(unreadRows(4, items, NOW, TZ)).toBe(3);
    expect(unreadRows(1, [items[1]!, items[0]!], NOW, TZ)).toBe(1);
  });

  it('dates inside an item: "18/10 · 21:00", the year when another', () => {
    expect(absoluteDate(at('2026-10-18T21:00:00'), NOW, TZ)).toBe(
      '18/10 · 21:00',
    );
    expect(absoluteDate(at('2027-01-05T09:00:00'), NOW, TZ)).toBe(
      '05/01/2027 · 09:00',
    );
  });
});

import type { InboxItem, NotificationPage } from '@nezfocus/shared';
import { describe, expect, it } from 'vitest';
import {
  applyCreate,
  applyDelete,
  applyFriend,
  applyRead,
  inboxItems,
  type InboxData,
} from './inboxCache';

const item = (id: string, read = false) =>
  ({
    id,
    type: 'friend_accepted',
    data: { actor_id: '2' },
    task_id: null,
    read,
    created_at: '2026-10-18T13:00:00.000Z',
    actor: null,
    server: null,
    channel: null,
    role_name: null,
    preview: null,
    friend: null,
  }) as InboxItem;

const data = (pages: InboxItem[][], unread: number): InboxData => ({
  pages: pages.map((items, n): NotificationPage => ({
    items,
    next_cursor: n < pages.length - 1 ? items.at(-1)!.id : '5',
    unread_count: n === 0 ? unread : 0,
  })),
  pageParams: pages.map(() => null),
});

const unread = (d: InboxData) => d.pages[0]!.unread_count;
const reads = (d: InboxData) =>
  inboxItems(d).map((i) => `${i.id}${i.read ? '' : '•'}`);

describe('inbox cache (REQ-NOTIF-05, S-NOTI-01)', () => {
  it('AC1: a new item goes on top, the badge +1; the same item twice counts once', () => {
    const d = data([[item('20'), item('10', true)]], 4);
    const once = applyCreate(d, item('30'));
    expect(reads(once)).toEqual(['30•', '20•', '10']);
    expect(unread(once)).toBe(5);
    expect(applyCreate(once, item('30'))).toBe(once);
    expect(unread(applyCreate(d, item('31', true)))).toBe(4);
  });

  it('AC2: read on another device → the dot goes, the badge -1; already read: no change', () => {
    const d = data([[item('20'), item('10')]], 2);
    const { data: after, complete } = applyRead(d, { ids: ['20'] });
    expect(reads(after)).toEqual(['20', '10•']);
    expect(unread(after)).toBe(1);
    expect(complete).toBe(true);
    expect(unread(applyRead(after, { ids: ['20'] }).data)).toBe(1);
  });

  it('an id the app has not loaded: count unsure (complete false)', () => {
    const d = data([[item('20')]], 3);
    expect(applyRead(d, { ids: ['3'] }).complete).toBe(false);
    expect(applyDelete(d, ['3']).complete).toBe(false);
  });

  it('AC3 / AC7: all up to before_id; a newer item stays unread and counted', () => {
    const d = data([[item('30'), item('20')], [item('10')]], 7);
    const { data: after, complete } = applyRead(d, {
      all: true,
      before_id: '20',
    });
    expect(reads(after)).toEqual(['30•', '20', '10']);
    expect(unread(after)).toBe(1);
    expect(complete).toBe(true);
  });

  it('NOTIFICATION_DELETE: the row goes, the badge counts what is left', () => {
    const d = data([[item('30'), item('20', true)], [item('10')]], 2);
    const { data: after } = applyDelete(d, ['30', '20']);
    expect(reads(after)).toEqual(['10•']);
    expect(unread(after)).toBe(1);
  });

  it('a request accepted here or elsewhere: the row turns to "đã là bạn bè", the note goes', () => {
    const request = (id: string, from: string) =>
      ({
        ...item(id),
        type: 'friend_request',
        data: { actor_id: from },
        friend: { state: 'pending', message: 'Mình là Giang' },
      }) as InboxItem;
    const d = data([[request('30', '7'), request('20', '8')]], 2);
    const [a, b] = inboxItems(applyFriend(d, '7'));
    expect(a!.friend).toEqual({ state: 'accepted', message: null });
    expect(b!.friend).toEqual({ state: 'pending', message: 'Mình là Giang' });
    expect(applyFriend(d, '9')).toBe(d);
  });
});

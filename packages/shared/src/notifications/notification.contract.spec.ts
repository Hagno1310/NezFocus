import { describe, expect, it } from 'vitest';
import { GatewayOp } from '../gateway/gateway.contract.js';
import { parseDispatch } from '../gateway/events.contract.js';
import {
  InboxItem,
  ListNotificationsQuery,
  MarkNotificationsReadRequest,
  Notification,
  NOTIFICATION_PAGE,
  NOTIFICATION_PUSH,
  NotificationData,
  NotificationPage,
  NotificationRoutes,
  NotificationType,
} from './notification.contract.js';
import { PushType } from './push.contract.js';

const ids = {
  actor_id: '11',
  server_id: '22',
  channel_id: '33',
  message_id: '44',
};

describe('notification data (REQ-NOTIF-05)', () => {
  it('lists every MVP type of notifications.type', () => {
    expect(NotificationType.options).toEqual([
      'mention',
      'reply',
      'friend_request',
      'friend_accepted',
      'task_assigned',
      'task_reminder',
      'task_unassigned',
      'missed_call',
      'owner_transferred',
      'moderation',
      'report_reviewed',
      'reports_pending',
      'profile_reset',
      'server_removed',
    ]);
    expect(Object.keys(NotificationData)).toEqual(NotificationType.options);
  });

  it('parses the four P2 types', () => {
    expect(
      NotificationData.mention.parse({ ...ids, via: 'role', role_id: '55' }),
    ).toEqual({ ...ids, via: 'role', role_id: '55' });
    expect(NotificationData.mention.parse({ ...ids, via: 'everyone' })).toEqual(
      { ...ids, via: 'everyone' },
    );
    expect(NotificationData.reply.parse(ids)).toEqual(ids);
    expect(NotificationData.friend_request.parse({ actor_id: '11' })).toEqual({
      actor_id: '11',
    });
    expect(NotificationData.friend_accepted.parse({ actor_id: '11' })).toEqual({
      actor_id: '11',
    });
  });

  it('rejects data missing a required field', () => {
    const { message_id: _, ...noMessage } = ids;
    expect(() => NotificationData.reply.parse(noMessage)).toThrow();
    expect(() => NotificationData.mention.parse(ids)).toThrow(); // via is required
    expect(() =>
      NotificationData.mention.parse({ ...ids, via: 'role' }),
    ).toThrow(); // @role needs role_id
    expect(() => NotificationData.friend_request.parse({})).toThrow();
    expect(() =>
      NotificationData.friend_accepted.parse({ actor_id: 'x' }),
    ).toThrow();
  });

  it('a notification carries the data of its own type', () => {
    const base = {
      id: '1',
      task_id: null,
      read: false,
      created_at: '2026-11-13T10:00:00.000Z',
    };
    expect(() =>
      Notification.parse({ ...base, type: 'reply', data: { actor_id: '11' } }),
    ).toThrow();
    expect(
      Notification.parse({
        ...base,
        type: 'friend_accepted',
        data: { actor_id: '11' },
      }),
    ).toEqual({ ...base, type: 'friend_accepted', data: { actor_id: '11' } });
  });

  it('NOTIFICATION_DELETE is a gateway event (SRS 5.4)', () => {
    expect(
      parseDispatch({
        op: GatewayOp.DISPATCH,
        t: 'NOTIFICATION_DELETE',
        s: 2,
        d: { ids: ['1'] },
      }),
    ).toEqual({ t: 'NOTIFICATION_DELETE', s: 2, d: { ids: ['1'] } });
  });
});

describe('inbox contract (P4-B1.1 #187)', () => {
  const author = {
    id: '11',
    username: 'binh.tran',
    display_name: 'Bình',
    avatar: null,
  };
  const item = {
    id: '9',
    type: 'mention',
    data: { ...ids, via: 'user' },
    task_id: null,
    read: false,
    created_at: '2026-10-18T13:10:00.000Z',
    actor: author,
    server: { id: '22', name: 'Ôn thi Giải tích 2' },
    channel: { id: '33', name: 'hoi-dap', type: 'text' },
    role_name: null,
    preview: { text: '@An tối nay 20:30 vào Phòng học', images: 0 },
    friend: null,
  };

  it('an inbox item is the stored item plus what the row shows', () => {
    expect(InboxItem.parse(item)).toEqual(item);
    const { preview: _, ...noPreview } = item;
    expect(() => InboxItem.parse(noPreview)).toThrow();
    // A deleted account keeps its id, names null (C-31 `deleted-actor`).
    const gone = { ...author, username: null, display_name: null };
    expect(InboxItem.parse({ ...item, actor: gone }).actor).toEqual(gone);
    expect(() =>
      InboxItem.parse({ ...item, type: 'reply', data: { actor_id: '11' } }),
    ).toThrow();
  });

  it('a friend request item says whether it was accepted', () => {
    const request = {
      ...item,
      type: 'friend_request',
      data: { actor_id: '11' },
      server: null,
      channel: null,
      preview: null,
      friend: { state: 'pending', message: 'Mình là Giang lớp K22' },
    };
    expect(InboxItem.parse(request).friend?.state).toBe('pending');
    expect(() =>
      InboxItem.parse({
        ...request,
        friend: { state: 'declined', message: null },
      }),
    ).toThrow();
  });

  it('a page: newest first, a cursor, the unread count of what is visible', () => {
    expect(NOTIFICATION_PAGE).toBe(30);
    expect(ListNotificationsQuery.parse({})).toEqual({});
    expect(ListNotificationsQuery.parse({ before: '9' })).toEqual({
      before: '9',
    });
    expect(() => ListNotificationsQuery.parse({ before: 'x' })).toThrow();
    const page = { items: [item], next_cursor: null, unread_count: 4 };
    expect(NotificationPage.parse(page)).toEqual(page);
    expect(() =>
      NotificationPage.parse({ ...page, unread_count: -1 }),
    ).toThrow();
  });

  it('marking read takes ids, or all up to before_id (AC7)', () => {
    expect(MarkNotificationsReadRequest.parse({ ids: ['1', '2'] })).toEqual({
      ids: ['1', '2'],
    });
    expect(
      MarkNotificationsReadRequest.parse({ all: true, before_id: '9' }),
    ).toEqual({ all: true, before_id: '9' });
    expect(() => MarkNotificationsReadRequest.parse({ ids: [] })).toThrow();
    expect(() => MarkNotificationsReadRequest.parse({ all: true })).toThrow();
    expect(() =>
      MarkNotificationsReadRequest.parse({
        ids: ['1'],
        all: true,
        before_id: '9',
      }),
    ).toThrow();
    expect(NotificationRoutes).toEqual({
      list: '/users/@me/notifications',
      read: '/users/@me/notifications/read',
    });
  });

  it('NOTIFICATION_CREATE carries the inbox item, NOTIFICATION_READ the read', () => {
    expect(
      parseDispatch({
        op: GatewayOp.DISPATCH,
        t: 'NOTIFICATION_CREATE',
        s: 1,
        d: item,
      }),
    ).toEqual({ t: 'NOTIFICATION_CREATE', s: 1, d: item });
    for (const d of [{ ids: ['9'] }, { all: true, before_id: '9' }])
      expect(
        parseDispatch({
          op: GatewayOp.DISPATCH,
          t: 'NOTIFICATION_READ',
          s: 2,
          d,
        }),
      ).toEqual({ t: 'NOTIFICATION_READ', s: 2, d });
  });

  it('which types push (REQ-NOTIF-02, spec 06 Push)', () => {
    expect(Object.keys(NOTIFICATION_PUSH)).toEqual(NotificationType.options);
    expect(
      Object.entries(NOTIFICATION_PUSH).filter(([, push]) => push !== null),
    ).toEqual([
      ['mention', 'mention'],
      ['reply', 'reply'],
      ['friend_request', 'friend_request'],
      ['task_assigned', 'task_assigned'],
      ['task_reminder', 'deadline'],
      ['owner_transferred', 'owner_transferred'],
    ]);
    for (const push of Object.values(NOTIFICATION_PUSH))
      if (push) expect(PushType.options).toContain(push);
  });
});

import type { NotificationRow } from './notifications.schema.js';
import type { NotificationsRepository } from './notifications.repository.js';
import type { EventPublisher } from '../gateway/event-publisher.js';
import type { SnowflakeGenerator } from '../../common/snowflake.js';
import { DbNotificationService } from './notification-service.js';
import type { InboxService } from './inbox.js';
import type { PushDispatcher } from './push-service.js';

const NOW = new Date('2026-11-13T10:00:00.000Z');
const AN = 1n;
const reply = {
  actor_id: '2',
  server_id: '3',
  channel_id: '4',
  message_id: '5',
};

function setup(existing: NotificationRow[] = []) {
  const rows = [...existing];
  const sent: { userId: bigint; t: string; d: unknown }[] = [];
  const pushed: { userId: bigint; itemId: bigint; type: string }[] = [];
  const repo = {
    insert: async (row: Omit<NotificationRow, 'createdAt'>) => {
      const dup = rows.some(
        (r) =>
          r.userId === row.userId &&
          row.data.message_id !== undefined &&
          r.data.message_id === row.data.message_id,
      );
      if (dup) return undefined;
      const created = { ...row, createdAt: NOW };
      rows.push(created);
      return created;
    },
    markReadByMessage: async (
      userId: bigint,
      channelId: bigint,
      upTo: bigint,
      at: Date,
    ) =>
      rows
        .filter(
          (r) =>
            r.userId === userId &&
            r.readAt === null &&
            ['mention', 'reply'].includes(r.type) &&
            r.data.channel_id === String(channelId) &&
            BigInt(r.data.message_id as string) <= upTo,
        )
        .map((r) => ((r.readAt = at), r.id)),
    deleteBySource: async (source: { message_id: bigint }) => {
      const gone = rows.filter(
        (r) => r.data.message_id === String(source.message_id),
      );
      return gone.map((r) => ({ id: r.id, userId: r.userId }));
    },
  } as unknown as NotificationsRepository;
  const events = {
    toUser: async (userId: bigint, t: string, d: unknown) =>
      void sent.push({ userId, t, d }),
  } as unknown as EventPublisher;
  let id = 100n;
  const service = new DbNotificationService(
    repo,
    events,
    { next: () => id++ } as SnowflakeGenerator,
    { now: () => NOW },
    {
      forItem: async (userId: bigint, itemId: bigint, type: string) =>
        void pushed.push({ userId, itemId, type }),
    } as unknown as PushDispatcher,
    // InboxService.items is tested on its own (inbox.e2e-spec): here the row's own fields.
    {
      items: async (_: bigint, list: NotificationRow[]) =>
        list.map((r) => ({
          id: String(r.id),
          type: r.type,
          task_id: r.taskId === null ? null : String(r.taskId),
          read: r.readAt !== null,
        })),
    } as unknown as InboxService,
  );
  return { service, rows, sent, pushed };
}

describe('NotificationService.create (REQ-NOTIF-05)', () => {
  it('stores type + data and sends NOTIFICATION_CREATE to the recipient', async () => {
    const { service, rows, sent } = setup();
    const id = await service.create(AN, 'reply', reply);
    expect(id).toBe(100n);
    expect(rows).toEqual([
      expect.objectContaining({
        id: 100n,
        userId: AN,
        type: 'reply',
        data: reply,
        taskId: null,
        readAt: null,
      }),
    ]);
    expect(sent).toEqual([
      {
        userId: AN,
        t: 'NOTIFICATION_CREATE',
        d: { id: '100', type: 'reply', task_id: null, read: false },
      },
    ]);
  });

  it('opts: task_id is kept, read creates the item already read', async () => {
    const { service, rows, sent } = setup();
    await service.create(
      AN,
      'task_assigned',
      {
        actor_id: '2',
        task_id: '9',
        server_id: '3',
        channel_id: '4',
        title: 'Nộp báo cáo',
        due_at: null,
      },
      {
        task_id: 9n,
        read: true,
      },
    );
    expect(rows[0]).toMatchObject({ taskId: 9n, readAt: NOW });
    expect(sent[0].d).toMatchObject({ task_id: '9', read: true });
  });

  it('a second item for the same (user, message) is not created (CR-12)', async () => {
    const { service, rows, sent } = setup();
    await service.create(AN, 'reply', reply);
    const again = await service.create(AN, 'mention', {
      ...reply,
      via: 'user',
    });
    expect(again).toBeNull();
    expect(rows).toHaveLength(1);
    expect(sent).toHaveLength(1);
  });

  it('(negative) no item for the person who caused it', async () => {
    const { service, rows, sent } = setup();
    expect(
      await service.create(2n, 'reply', reply), // actor_id is 2
    ).toBeNull();
    expect(rows).toHaveLength(0);
    expect(sent).toHaveLength(0);
  });

  it('(negative) data that does not match its type is refused', async () => {
    const { service, rows } = setup();
    await expect(
      service.create(AN, 'reply', { actor_id: '2' } as never),
    ).rejects.toThrow();
    expect(rows).toHaveLength(0);
  });
});

describe('NotificationService.create → push (REQ-NOTIF-02, CR-28 #36)', () => {
  it('hands each new item to push, which decides whether the type has one', async () => {
    const { service, pushed } = setup();
    await service.create(AN, 'reply', reply);
    expect(pushed).toEqual([{ userId: AN, itemId: 100n, type: 'reply' }]);
  });

  it('(negative) no push for an item that was not created', async () => {
    const { service, pushed } = setup();
    await service.create(AN, 'reply', reply);
    await service.create(AN, 'mention', { ...reply, via: 'user' });
    await service.create(2n, 'reply', reply); // the actor itself
    expect(pushed).toHaveLength(1);
  });
});

describe('NotificationService.deleteBySource (REQ-NOTIF-05)', () => {
  it('sends NOTIFICATION_DELETE {ids} to each owner of a removed item', async () => {
    const { service, sent } = setup([row(10n, AN), row(11n, 7n), row(12n, AN)]);
    await service.deleteBySource({ message_id: 5n });
    expect(sent).toEqual([
      { userId: AN, t: 'NOTIFICATION_DELETE', d: { ids: ['10', '12'] } },
      { userId: 7n, t: 'NOTIFICATION_DELETE', d: { ids: ['11'] } },
    ]);
  });

  it('nothing removed → no event', async () => {
    const { service, sent } = setup();
    await service.deleteBySource({ message_id: 5n });
    expect(sent).toEqual([]);
  });
});

const row = (id: bigint, userId: bigint): NotificationRow => ({
  id,
  userId,
  type: 'reply',
  data: reply,
  taskId: null,
  readAt: null,
  createdAt: NOW,
});

describe('NotificationService.markReadByMessage (REQ-NOTIF-05 AC5)', () => {
  it('reading in the channel marks my items up to that message, NOTIFICATION_READ', async () => {
    const { service, rows, sent } = setup();
    await service.create(AN, 'reply', reply); // message 5 in channel 4
    await service.create(AN, 'mention', {
      ...reply,
      message_id: '7',
      via: 'user',
    });
    sent.length = 0;
    await service.markReadByMessage(AN, 4n, 6n);
    expect(rows.map((r) => r.readAt)).toEqual([NOW, null]);
    expect(sent).toEqual([
      { userId: AN, t: 'NOTIFICATION_READ', d: { ids: ['100'] } },
    ]);
  });

  it('(negative) nothing unread there: no event', async () => {
    const { service, sent } = setup();
    await service.create(AN, 'reply', reply);
    sent.length = 0;
    await service.markReadByMessage(AN, 99n, 6n);
    expect(sent).toEqual([]);
  });
});

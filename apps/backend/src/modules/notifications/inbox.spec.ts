import { ErrorCode } from '@nezfocus/shared';
import { describe, expect, it } from 'vitest';
import type { Clock } from '../../common/clock.js';
import type { BlockQuery } from '../friends/block-query.js';
import type { EventPublisher } from '../gateway/event-publisher.js';
import type { PermissionService } from '../permissions/permission.service.js';
import type { SettingsService } from '../users/settings.service.js';
import { InboxService } from './inbox.js';
import type { InboxSourcesRepository } from './inbox-sources.repository.js';
import type { NotificationsRepository } from './notifications.repository.js';
import type { NotificationRow } from './notifications.schema.js';

const AN = 1n;
const NOW = new Date('2026-10-18T13:12:00.000Z');

const row = (id: number, channel: string, read = false): NotificationRow =>
  ({
    id: BigInt(id),
    userId: AN,
    type: 'reply',
    data: {
      actor_id: '2',
      server_id: '3',
      channel_id: channel,
      message_id: String(id),
    },
    taskId: null,
    readAt: read ? NOW : null,
    createdAt: NOW,
  }) as NotificationRow;

// A repository over an in-memory table, newest first; channel '9' is out of sight.
function setup(rows: NotificationRow[]) {
  const sent: { t: string; d: unknown }[] = [];
  const marked: bigint[] = [];
  const repo = {
    page: async (_u: bigint, before: bigint | undefined, limit: number) =>
      rows.filter((r) => before === undefined || r.id < before).slice(0, limit),
    unread: async () => rows.filter((r) => !r.readAt),
    owned: async (_u: bigint, ids: bigint[]) =>
      rows.filter((r) => ids.includes(r.id)).length,
    markRead: async (_u: bigint, ids: bigint[]) => void marked.push(...ids),
    markAllRead: async () => undefined,
  } as unknown as NotificationsRepository;
  const empty = async () => new Map();
  const sources = {
    people: empty,
    servers: empty,
    channels: empty,
    roles: empty,
    messages: async () =>
      new Map([['5', { content: 'Slide chương 4', images: 0 }]]),
    friendships: empty,
    memberOf: async () => new Set<string>(),
  } as unknown as InboxSourcesRepository;
  const permissions = {
    can: async (_u: bigint, scope: { channelId?: bigint }) =>
      scope.channelId !== 9n,
  } as unknown as PermissionService;
  const blocks = {
    blockedIds: async () => [],
    blockerIds: async () => [],
  } as unknown as BlockQuery;
  const settings = {
    get: async () => {
      throw new Error('no user_settings');
    },
  } as unknown as SettingsService;
  const events = {
    toUser: async (_u: bigint, t: string, d: unknown) =>
      void sent.push({ t, d }),
  } as unknown as EventPublisher;
  const clock = { now: () => NOW } as Clock;
  const inbox = new InboxService(
    repo,
    sources,
    permissions,
    blocks,
    settings,
    events,
    clock,
  );
  return { inbox, sent, marked };
}

describe('InboxService (REQ-NOTIF-05)', () => {
  it('AC4: one id that is not mine → 40401, nothing marked, nothing sent', async () => {
    const { inbox, sent, marked } = setup([row(5, '4')]);
    await expect(
      inbox.markRead(AN, { ids: ['5', '77'] }),
    ).rejects.toMatchObject({ code: ErrorCode.NotFound });
    expect(marked).toEqual([]);
    expect(sent).toEqual([]);
  });

  it('AC2: my ids turn read and every device hears NOTIFICATION_READ', async () => {
    const { inbox, sent, marked } = setup([row(5, '4')]);
    await inbox.markRead(AN, { ids: ['5', '5'] });
    expect(marked).toEqual([5n]);
    expect(sent).toEqual([{ t: 'NOTIFICATION_READ', d: { ids: ['5', '5'] } }]);
  });

  it('a page skips hidden rows and scans on; the badge counts only what shows', async () => {
    // 40 rows: every other one in channel 9 (out of sight) → 20 visible, no next page.
    const rows = Array.from({ length: 40 }, (_, i) =>
      row(100 - i, i % 2 ? '9' : '4'),
    );
    const { inbox } = setup(rows);
    const page = await inbox.page(AN);
    expect(page.items).toHaveLength(20);
    expect(
      page.items.every((i) => i.type === 'reply' && i.data.channel_id === '4'),
    ).toBe(true);
    expect(page.next_cursor).toBeNull();
    expect(page.unread_count).toBe(20);
  });

  it('a user without settings still gets the item (locale only for previews)', async () => {
    const { inbox } = setup([]);
    const [item] = await inbox.items(AN, [row(5, '4')]);
    expect(item!.preview).toEqual({ text: 'Slide chương 4', images: 0 });
  });
});

import type { EventEmitter2 } from '@nestjs/event-emitter';
import type { EventPublisher } from '../gateway/event-publisher.js';
import type { PermissionService } from '../permissions/permission.service.js';
import type { MessagesService } from './messages.service.js';
import type {
  ChannelReadState,
  ReadStatesRepository,
} from './read-states.repository.js';
import { ReadStatesService } from './read-states.service.js';

// C-32 DMRow badge: the unread count the repository works out reaches READY and MESSAGE_ACK.
// What it counts (not mine, not deleted) is a query: test/dm.e2e-spec.ts › C-32.
describe('ReadStatesService unread_count (C-32)', () => {
  const dm: ChannelReadState = {
    channelId: 30n,
    serverId: null,
    lastMessageId: 35n,
    lastReadMessageId: 31n,
    mentionCount: 0,
    unreadCount: 3,
  };
  const text: ChannelReadState = {
    channelId: 40n,
    serverId: 100n,
    lastMessageId: 45n,
    lastReadMessageId: 41n,
    mentionCount: 1,
    unreadCount: 0,
  };
  const sent: { name: string; d: unknown }[] = [];
  const repo = {
    forUser: async () => [dm, text],
    ack: async () => ({ lastRead: 33n, mentionCount: 0, unreadCount: 2 }),
    messageInChannel: async () => true,
  } as unknown as ReadStatesRepository;
  const service = new ReadStatesService(
    repo,
    { viewable: async () => {} } as unknown as MessagesService,
    { can: async () => true } as unknown as PermissionService,
    {
      toUser: async (_: bigint, name: string, d: unknown) => {
        sent.push({ name, d });
      },
    } as unknown as EventPublisher,
    { emit: () => true } as unknown as EventEmitter2,
  );

  it('READY: a DM carries its unread count, a server channel 0', async () => {
    const states = await service.forReady(1n);
    expect(states.map((s) => [s.channel_id, s.unread_count])).toEqual([
      ['30', 3],
      ['40', 0],
    ]);
  });

  it('MESSAGE_ACK: the count left after the new last read', async () => {
    await service.ack(1n, 30n, 33n);
    expect(sent.at(-1)).toEqual({
      name: 'MESSAGE_ACK',
      d: {
        channel_id: '30',
        message_id: '33',
        mention_count: 0,
        unread_count: 2,
      },
    });
  });
});

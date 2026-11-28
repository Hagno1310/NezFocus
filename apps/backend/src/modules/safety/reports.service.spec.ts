import { ErrorCode } from '@nezfocus/shared';
import { AppError } from '../../common/app-error.js';
import { fixedClock } from '../../common/clock.js';
import { MemoryKeyValueStore } from '../../redis/key-value-store.js';
import type { MessageActionsService } from '../messaging/message-actions.service.js';
import type { MessagesService } from '../messaging/messages.service.js';
import type { NotificationService } from '../notifications/notification-service.js';
import type { PermissionService } from '../permissions/permission.service.js';
import type { ModerationService } from '../servers/moderation.service.js';
import type { ServersRepository } from '../servers/servers.repository.js';
import type { ObjectStorage } from '../storage/object-storage.js';
import type { SnowflakeGenerator } from '../../common/snowflake.js';
import type { ReportsRepository } from './reports.repository.js';
import type { ReportTargetRow } from './reports.schema.js';
import { ReportsService } from './reports.service.js';

const SERVER = 1000n;
const BINH = 2n;
const KHANH = 5n;

// A profile target of Khánh, pending in the server's tab.
function world() {
  const target: ReportTargetRow = {
    id: 77n,
    caseNo: 1,
    serverId: SERVER,
    targetType: 'user',
    targetId: KHANH,
    channelId: null,
    subjectId: KHANH,
    adminOnly: false,
    status: 'open',
    firstReportedAt: new Date('2026-11-05T12:00:00Z'),
    handledBy: null,
    handledAt: null,
    handledVia: null,
    actions: null,
  };
  const repo = {
    messageChannelIds: async () => [],
    visibleTarget: async () => ({ ...target }),
    close: async (_id: bigint, decision: Partial<ReportTargetRow>) => {
      if (target.status !== 'open') return undefined;
      Object.assign(target, decision);
      return { ...target };
    },
  } as unknown as ReportsRepository;
  const moderation = {
    kick: vi.fn(async () => {}),
  } as unknown as ModerationService;
  const clock = fixedClock();
  const store = new MemoryKeyValueStore(clock);
  const service = new ReportsService(
    repo,
    {} as MessagesService,
    {} as MessageActionsService,
    moderation,
    { isMember: async () => true } as unknown as ServersRepository,
    {
      can: async () => true,
      whoCan: async (ids: bigint[]) => new Set(ids),
    } as unknown as PermissionService,
    {} as NotificationService,
    {} as ObjectStorage,
    store,
    {} as SnowflakeGenerator,
    clock,
  );
  return { service, target, store, moderation };
}

describe('ReportsService.act (REQ-SAFE-01 AC7, REQ-ROLE-05)', () => {
  it('a target someone closed just before the lock was taken → 40901, and nobody is kicked', async () => {
    const { service, target, store, moderation } = world();
    const take = store.setIfAbsent.bind(store);
    vi.spyOn(store, 'setIfAbsent').mockImplementation(async (...args) => {
      // Another moderator finished and let go of the lock right before this one got it.
      target.status = 'dismissed';
      return take(...args);
    });
    const err = await service
      .act(BINH, SERVER, target.id, {
        action: 'kick',
        reason: null,
        delete_message: false,
      })
      .catch((e: unknown) => e);
    expect(err).toBeInstanceOf(AppError);
    expect((err as AppError).code).toBe(ErrorCode.Conflict);
    expect(moderation.kick).not.toHaveBeenCalled();
  });
});

import { ErrorCode } from '@nezfocus/shared';
import { describe, expect, it } from 'vitest';
import { createFakeServerReportsRepository } from './FakeServerReportsRepository';

describe('FakeServerReportsRepository', () => {
  it('one decision closes the target; the second moderator gets 40901', async () => {
    const repo = createFakeServerReportsRepository(0);
    const done = await repo.act('s', 'r-khanh', {
      action: 'timeout',
      level: '1h',
      reason: null,
      delete_message: true,
    });
    expect(done.status).toBe('handled');
    expect(done.result?.actions.map((a) => a.type)).toEqual([
      'delete_message',
      'timeout',
    ]);
    await expect(
      repo.act('s', 'r-khanh', { action: 'dismiss' }),
    ).rejects.toMatchObject({ code: ErrorCode.Conflict });
    const open = await repo.list('s', { status: 'open' });
    expect(open.open_count).toBe(1);
    expect(open.targets.map((x) => x.id)).toEqual(['r-nam']);
  });

  it('?message_id= lists the targets of one message', async () => {
    const repo = createFakeServerReportsRepository(0);
    const res = await repo.list('s', { status: 'open', messageId: 'm-khanh' });
    expect(res.targets.map((x) => x.report_count)).toEqual([2]);
  });
});

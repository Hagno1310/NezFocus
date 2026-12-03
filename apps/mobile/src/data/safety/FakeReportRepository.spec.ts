import { ErrorCode } from '@nezfocus/shared';
import { describe, expect, it } from 'vitest';
import {
  createFakeReportRepository,
  FAKE_GONE_MESSAGE_ID,
} from './FakeReportRepository';

const repo = () => createFakeReportRepository(0);
const server = (id: string) =>
  ({ target_type: 'server', server_id: id, reason: 'spam' }) as const;
const codeOf = (p: Promise<unknown>) =>
  p.then(
    () => null,
    (e: { code: number; retry_after?: number | null }) => e,
  );

describe('FakeReportRepository submit (REQ-SAFE-01)', () => {
  it('AC2: 20 reports a day go through, the 21st is 40029 with Retry-After', async () => {
    const r = repo();
    for (let i = 1; i <= 20; i++) await r.submit(server(String(i)), `k${i}`);
    const err = await codeOf(r.submit(server('21'), 'k21'));
    expect(err?.code).toBe(ErrorCode.RateLimited);
    expect(err?.retry_after).toBeGreaterThan(0);
  });
  it('AC10: re-reporting a target still pending succeeds and is not counted', async () => {
    const r = repo();
    for (let i = 1; i <= 20; i++) await r.submit(server(String(i)), `k${i}`);
    await expect(r.submit(server('5'), 'again')).resolves.toBeUndefined();
  });
  it('a message deleted meanwhile → 40401', async () => {
    const err = await codeOf(
      repo().submit(
        {
          target_type: 'message',
          channel_id: '300',
          message_id: FAKE_GONE_MESSAGE_ID,
          reason: 'scam',
        },
        'k',
      ),
    );
    expect(err?.code).toBe(ErrorCode.NotFound);
  });
  it('"Khác" with no description → 40001', async () => {
    const err = await codeOf(
      repo().submit(
        { target_type: 'server', server_id: '1', reason: 'other' },
        'k',
      ),
    );
    expect(err?.code).toBe(ErrorCode.ValidationError);
  });
});

describe('FakeReportRepository queue (08 S-SET-05)', () => {
  it('one decision closes the target; the second moderator gets 40901', async () => {
    const r = repo();
    const done = await r.act('s', 'r-khanh', {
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
      r.act('s', 'r-khanh', { action: 'dismiss' }),
    ).rejects.toMatchObject({ code: ErrorCode.Conflict });
    const open = await r.list('s', { status: 'open' });
    expect(open.open_count).toBe(1);
    expect(open.targets.map((x) => x.id)).toEqual(['r-nam']);
  });

  it('lists in the server order: pending oldest first, handled newest first', async () => {
    let now = Date.parse('2026-10-18T13:12:00Z');
    const r = createFakeReportRepository(0, () => now);
    expect(
      (await r.list('s', { status: 'open' })).targets.map((x) => x.id),
    ).toEqual(['r-nam', 'r-khanh']);
    await r.act('s', 'r-nam', { action: 'dismiss' });
    now += 60_000;
    await r.act('s', 'r-khanh', { action: 'dismiss' });
    expect(
      (await r.list('s', { status: 'handled' })).targets.map((x) => x.id),
    ).toEqual([
      'r-khanh',
      'r-nam',
      'r-nam-admin',
      'r-khanh-admin',
      'r-mai',
      'r-phong',
      'r-phuc',
    ]);
  });

  it('?message_id= lists the targets of one message', async () => {
    const res = await repo().list('s', {
      status: 'open',
      messageId: 'm-khanh',
    });
    expect(res.targets.map((x) => x.report_count)).toEqual([2]);
  });
});

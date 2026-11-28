import { ErrorCode } from '@nezfocus/shared';
import { describe, expect, it } from 'vitest';
import {
  createFakeReportSubmitRepository,
  FAKE_GONE_MESSAGE_ID,
} from './FakeReportSubmitRepository';

const repo = () => createFakeReportSubmitRepository(0);
const server = (id: string) =>
  ({ target_type: 'server', server_id: id, reason: 'spam' }) as const;
const codeOf = (p: Promise<unknown>) =>
  p.then(
    () => null,
    (e: { code: number; retry_after?: number | null }) => e,
  );

describe('FakeReportSubmitRepository (REQ-SAFE-01)', () => {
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

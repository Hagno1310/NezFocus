import {
  CreateReportRequest,
  ErrorCode,
  REPORTS_PER_DAY,
} from '@nezfocus/shared';
import type { ReportSubmitRepository } from '../../domain/safety/submitReport';
import { ApiError } from '../api/client';

// A message id the fake treats as deleted while the sheet was open (10 S-MOD-02 edge 40401).
export const FAKE_GONE_MESSAGE_ID = '404';

const DAY_MS = 24 * 60 * 60 * 1000;
// The fake's day is Asia/Ho_Chi_Minh; the backend's is user_settings.timezone (CR-07 mục 11).
const TZ_OFFSET_MS = 7 * 60 * 60 * 1000;

const fail = (status: number, code: number, extra = {}) =>
  new ApiError(status, { code, message: `fake ${code}`, ...extra });

const targetKey = (b: CreateReportRequest) =>
  b.target_type === 'message'
    ? `message:${b.message_id}`
    : b.target_type === 'user'
      ? `user:${b.user_id}:${b.server_id ?? ''}`
      : `server:${b.server_id}`;

// EXPO_PUBLIC_FAKE=reports (WORKFLOW 4.2): the backend rules of POST /reports that the
// sheet shows — 20 a day, a re-report of a pending target not counted (AC10), 40401, 40001.
export function createFakeReportSubmitRepository(
  delayMs = 400,
  now: () => number = Date.now,
): ReportSubmitRepository {
  const wait = () => new Promise((r) => setTimeout(r, delayMs));
  const pending = new Set<string>();
  const sentOn = new Map<number, number>(); // local day → reports counted

  return {
    async submit(body) {
      await wait();
      if (!CreateReportRequest.safeParse(body).success)
        throw fail(400, ErrorCode.ValidationError);
      if (
        body.target_type === 'message' &&
        body.message_id === FAKE_GONE_MESSAGE_ID
      )
        throw fail(404, ErrorCode.NotFound);
      const key = targetKey(body);
      if (pending.has(key)) return;
      const local = now() + TZ_OFFSET_MS;
      const day = Math.floor(local / DAY_MS);
      const count = sentOn.get(day) ?? 0;
      if (count >= REPORTS_PER_DAY)
        throw fail(429, ErrorCode.RateLimited, {
          retry_after: Math.ceil(((day + 1) * DAY_MS - local) / 1000),
        });
      sentOn.set(day, count + 1);
      pending.add(key);
    },
  };
}

export const fakeReportSubmitRepository = createFakeReportSubmitRepository();

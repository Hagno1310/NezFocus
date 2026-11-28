import { describe, expect, it } from 'vitest';
import {
  CreateReportRequest,
  ReportActionRequest,
  ReportListQuery,
  reportFilePath,
} from './report.contract.js';

const message = {
  target_type: 'message',
  channel_id: '1001',
  message_id: '1002',
};
const issuesOf = (body: unknown) =>
  CreateReportRequest.safeParse(body).error?.issues.map((i) => ({
    path: i.path.join('.'),
    code:
      (i as { params?: { code?: string } }).params?.code ??
      i.code.toUpperCase(),
  }));

describe('CreateReportRequest (REQ-SAFE-01)', () => {
  it('a message and a server take the six message reasons, "Gian lận học tập" among them', () => {
    for (const reason of [
      'spam',
      'cheating',
      'harassment',
      'sensitive',
      'scam',
    ]) {
      expect(
        CreateReportRequest.safeParse({ ...message, reason }).success,
      ).toBe(true);
      expect(
        CreateReportRequest.safeParse({
          target_type: 'server',
          server_id: '1',
          reason,
        }).success,
      ).toBe(true);
    }
    expect(
      CreateReportRequest.safeParse({ ...message, reason: 'impersonation' })
        .success,
    ).toBe(false);
  });

  it('a profile takes only the four profile reasons (CR-18 #2)', () => {
    for (const reason of ['offensive_profile', 'impersonation', 'spam'])
      expect(
        CreateReportRequest.safeParse({
          target_type: 'user',
          user_id: '7',
          reason,
        }).success,
      ).toBe(true);
    expect(
      CreateReportRequest.safeParse({
        target_type: 'user',
        user_id: '7',
        reason: 'cheating',
      }).success,
    ).toBe(false);
  });

  it('a profile report may come with the server it was opened in, or none (CR-28 #44b)', () => {
    const parsed = CreateReportRequest.parse({
      target_type: 'user',
      user_id: '7',
      server_id: '9',
      reason: 'spam',
    });
    expect(parsed).toMatchObject({ server_id: '9' });
  });

  it('"Khác" needs a description; a blank one counts as none (v1.6)', () => {
    expect(issuesOf({ ...message, reason: 'other' })).toEqual([
      { path: 'description', code: 'required' },
    ]);
    expect(
      issuesOf({ ...message, reason: 'other', description: '   ' }),
    ).toEqual([{ path: 'description', code: 'required' }]);
    expect(
      CreateReportRequest.parse({
        ...message,
        reason: 'other',
        description: '  Bán đề thi  ',
      }),
    ).toMatchObject({ description: 'Bán đề thi' });
  });

  it('the description is at most 500 characters', () => {
    expect(
      CreateReportRequest.safeParse({
        ...message,
        reason: 'spam',
        description: 'a'.repeat(500),
      }).success,
    ).toBe(true);
    expect(
      issuesOf({ ...message, reason: 'spam', description: 'a'.repeat(501) }),
    ).toEqual([{ path: 'description', code: 'TOO_BIG' }]);
  });
});

describe('ReportActionRequest (REQ-ROLE-05 from the Báo cáo screen)', () => {
  it('a timeout is sent as a level (CR-28 #43d); the message goes only when asked', () => {
    expect(
      ReportActionRequest.parse({ action: 'timeout', level: '1h' }),
    ).toEqual({ action: 'timeout', level: '1h', delete_message: false });
    expect(
      ReportActionRequest.safeParse({
        action: 'timeout',
        timeout_until: '2026-10-18T14:12:00Z',
      }).success,
    ).toBe(false);
  });

  it('a ban keeps "Xóa tin nhắn gần đây"', () => {
    expect(
      ReportActionRequest.parse({
        action: 'ban',
        delete_message_days: 7,
        delete_message: false,
      }),
    ).toEqual({ action: 'ban', delete_message_days: 7, delete_message: false });
    expect(
      ReportActionRequest.safeParse({ action: 'ban', delete_message_days: 3 })
        .success,
    ).toBe(false);
  });
});

describe('ReportListQuery', () => {
  it('defaults to the pending tab', () => {
    expect(ReportListQuery.parse({})).toEqual({ status: 'open', limit: 50 });
  });
});

describe('reportFilePath', () => {
  it('reads an evidence image through the report (CR-28 #43e)', () => {
    expect(reportFilePath('1', '2', '3', 'thumbnail')).toBe(
      '/servers/1/reports/2/attachments/3/thumbnail',
    );
  });
});

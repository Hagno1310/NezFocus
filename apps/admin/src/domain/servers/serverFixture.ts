import type { AdminReportRow, AdminServerDetail } from '@nezfocus/shared';

export const caseRow = (
  over: Partial<AdminReportRow> = {},
): AdminReportRow => ({
  case_no: 61,
  target_type: 'message',
  status: 'open',
  subject: { id: '15', username: 'tuan.hoang' },
  place: {
    kind: 'channel',
    server_id: '51',
    server_name: 'Ôn thi Giải tích 2',
    channel_name: 'thong-bao',
  },
  scope: 'moderated',
  admin_only_reason: null,
  overdue: false,
  report_count: 1,
  reasons: ['other'],
  first_reported_at: '2026-10-19T12:00:00Z',
  handled: null,
  ...over,
});

// W2 world A, 19/10/2026 22:00: Ôn thi Giải tích 2 (an.nguyen) with three open cases.
export function onThiGT2(
  over: Partial<AdminServerDetail> = {},
): AdminServerDetail {
  return {
    id: '51',
    name: 'Ôn thi Giải tích 2',
    icon_url: null,
    study: true,
    created_at: '2026-10-01T01:30:00Z',
    owner: { id: '11', username: 'an.nguyen', suspension: null },
    member_count: 24,
    channel_count: 7,
    state: { kind: 'active' },
    open_reports: [
      caseRow(),
      caseRow({ case_no: 62, reasons: ['spam'] }),
      caseRow({
        case_no: 63,
        target_type: 'server',
        subject: null,
        place: {
          kind: 'server',
          server_id: '51',
          server_name: 'Ôn thi Giải tích 2',
        },
        scope: 'admin_only',
        admin_only_reason: 'server',
      }),
    ],
    open_total: 3,
    handled_reports: [],
    handled_total: 0,
    history: [],
    ...over,
  };
}

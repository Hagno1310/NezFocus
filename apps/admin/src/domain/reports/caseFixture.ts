import type { AdminReportDetail, EvidenceMessage } from '@nezfocus/shared';

const person = (id: string, username: string, display_name: string) => ({
  id,
  username,
  display_name,
  avatar: null,
});

const msg = (
  id: string,
  who: ReturnType<typeof person>,
  time: string,
  content: string,
  reported = false,
): EvidenceMessage => ({
  id,
  author: who,
  type: 'default' as EvidenceMessage['type'],
  content,
  attachments: [],
  created_at: `2026-10-18T${time}:00Z`,
  edited_at: null,
  reported,
});

const khanh = person('11', 'khanh.le', 'Khánh');
const ha = person('12', 'ha.nguyen', 'Hà');

// W1 world A, case #57: Khánh's message in #hoi-dap, two reports, a moderated case over 24 hours.
export function case57(
  over: Partial<AdminReportDetail> = {},
): AdminReportDetail {
  return {
    case_no: 57,
    target_type: 'message',
    status: 'open',
    subject: { id: '11', username: 'khanh.le' },
    place: {
      kind: 'channel',
      server_id: '1',
      server_name: 'Ôn thi Giải tích 2',
      channel_name: 'hoi-dap',
    },
    scope: 'moderated',
    admin_only_reason: null,
    overdue: true,
    report_count: 2,
    reasons: ['cheating', 'scam'],
    first_reported_at: '2026-10-18T13:07:00Z',
    handled: null,
    evidence: {
      kind: 'message',
      taken_at: '2026-10-18T13:07:00Z',
      channel: { id: '5', name: 'hoi-dap' },
      messages: [
        msg('1', ha, '13:01', 'Có ai có đề giữa kỳ năm ngoái không?'),
        msg('2', khanh, '13:05', 'Bán đề thi giữa kỳ có đáp án 50k', true),
        msg('3', ha, '13:06', 'Đề chưa thi thì làm gì có đáp án'),
      ],
    },
    reports: [
      {
        reason: 'cheating',
        description: 'Bán đề thi có đáp án ngay trong nhóm ôn thi',
        created_at: '2026-10-18T13:07:00Z',
        reporter: { id: '12', username: 'ha.nguyen' },
      },
      {
        reason: 'scam',
        description: null,
        created_at: '2026-10-18T13:09:00Z',
        reporter: { id: '13', username: 'mai.tran' },
      },
    ],
    current: { kind: 'message', exists: true, edited_at: null, content: null },
    subject_account: {
      id: '11',
      username: 'khanh.le',
      status: 'active',
      suspension: null,
      owned_servers: [{ id: '58', name: 'Chợ tài liệu K22' }],
      history: [],
    },
    subject_membership: 'member',
    receipt: null,
    available_actions: [
      { action: 'dismiss', blocked: null },
      { action: 'delete_message', blocked: null },
      { action: 'suspend', blocked: null },
    ],
    ...over,
  };
}

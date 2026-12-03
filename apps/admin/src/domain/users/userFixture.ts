import type { AdminHistoryItem, AdminLiveUser } from '@nezfocus/shared';
import { case57 } from '../reports/caseFixture';

export const historyItem = (
  over: Partial<AdminHistoryItem> = {},
): AdminHistoryItem => ({
  id: '700',
  action: 'MESSAGE_DELETE',
  at: '2026-10-18T13:05:00Z',
  admin: { id: '1', name: 'Hiếu' },
  case_no: 56,
  duration: null,
  message_deleted: true,
  reason: null,
  message: null,
  note: null,
  server_name: null,
  ...over,
});

const row = (caseNo: number, at: string) => {
  const { evidence, reports, current, ...rest } = case57({ case_no: caseNo });
  void evidence;
  void reports;
  void current;
  return {
    case_no: rest.case_no,
    target_type: rest.target_type,
    status: rest.status,
    subject: { id: '31', username: 'vu.dang' },
    place: { kind: 'dm' as const, between: ['vu.dang', 'an.nguyen'] },
    scope: 'admin_only' as const,
    admin_only_reason: 'dm' as const,
    overdue: false,
    report_count: 1,
    reasons: ['scam' as const],
    first_reported_at: at,
    handled: null,
  };
};

// W2 world A, 19/10/2026 21:55: vu.dang with two open cases (#60, #68) and two deletes.
export function vuDang(over: Partial<AdminLiveUser> = {}): AdminLiveUser {
  return {
    deleted: false,
    id: '31',
    username: 'vu.dang',
    email: 'vu.dang@gmail.com',
    display_name: 'Vũ',
    avatar: null,
    bio: 'Kèo thơm mỗi ngày, inbox nhận link',
    profile_updated_at: '2026-10-12T16:10:00Z',
    account_status: 'active',
    suspension: null,
    deletion_at: null,
    created_at: '2026-09-11T15:47:00Z',
    last_active_on: null,
    open_reports: [
      row(60, '2026-10-19T12:00:00Z'),
      row(68, '2026-10-19T13:00:00Z'),
    ],
    handled_reports: 4,
    history: [
      historyItem(),
      historyItem({
        id: '690',
        at: '2026-10-16T04:15:00Z',
        admin: { id: '2', name: 'Trâm' },
        case_no: 46,
      }),
    ],
    servers: [
      {
        id: '41',
        name: 'Soi kèo bóng đá',
        icon_url: null,
        role: 'owner',
        member_count: 12,
        joined_at: '2026-10-14T15:40:00Z',
      },
      {
        id: '42',
        name: 'Nhóm đồ án Mobile',
        icon_url: null,
        role: 'member',
        member_count: 7,
        joined_at: '2026-09-20T02:00:00Z',
      },
    ],
    owner_passed_on: false,
    owned_servers: [{ id: '41', name: 'Soi kèo bóng đá' }],
    ...over,
  };
}

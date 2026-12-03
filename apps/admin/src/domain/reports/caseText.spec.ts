import {
  decide,
  initialDecision,
} from '../../shared/ui/decision/decisionState';
import { case57, serverCase } from './caseFixture';
import {
  actionRequest,
  caseActions,
  changedParts,
  confirmLabel,
  durationNote,
  historyTitle,
  listText,
  nextCase,
  noteParts,
  receiptFacts,
  receiptSentence,
} from './caseText';

const NOW = Date.parse('2026-10-19T14:46:00Z'); // 19/10/2026 21:46 in Vietnam
const gone = {
  kind: 'message' as const,
  exists: false,
  edited_at: null,
  content: null,
};

describe('caseActions (REQ-ADMIN-03 Hành động)', () => {
  it('a message: dismiss / delete / suspend, the checkbox while the message exists', () => {
    const actions = caseActions(case57());
    expect(actions.map((a) => a.label)).toEqual([
      'Bỏ qua',
      'Xóa tin',
      'Khóa tài khoản',
    ]);
    expect(actions[2]!.fields).toEqual([
      'duration',
      'reason',
      'deleteMessage',
      'message',
      'note',
    ]);
  });

  it('message-deleted: "Xóa tin" greyed with why, no checkbox', () => {
    const actions = caseActions(
      case57({
        current: gone,
        available_actions: [
          { action: 'dismiss', blocked: null },
          { action: 'delete_message', blocked: 'message_deleted' },
          { action: 'suspend', blocked: null },
        ],
      }),
    );
    expect(actions[1]!.disabledReason).toBe('Tin đã bị xóa');
    expect(actions[2]!.fields).not.toContain('deleteMessage');
  });
});

describe('confirmLabel (C-50: the button says the consequence)', () => {
  const d = case57();
  const state = (action: string, over = {}) => ({
    ...decide.choose(
      initialDecision({ duration: '7d', deleteMessage: true }),
      action,
    ),
    ...over,
  });

  it('per action', () => {
    expect(confirmLabel(d, state('dismiss'))).toEqual({
      label: 'Bỏ qua 2 báo cáo',
      tone: 'primary',
    });
    expect(confirmLabel(d, state('delete_message')).label).toBe(
      'Xóa tin của khanh.le',
    );
    expect(confirmLabel(d, state('suspend')).label).toBe(
      'Khóa khanh.le 7 ngày và xóa tin',
    );
    expect(
      confirmLabel(d, state('suspend', { duration: 'permanent' })).label,
    ).toBe('Khóa vĩnh viễn khanh.le và xóa tin');
    expect(
      confirmLabel(d, state('suspend', { deleteMessage: false })).label,
    ).toBe('Khóa khanh.le 7 ngày');
  });

  it('no "và xóa tin" once the message is gone', () => {
    expect(
      confirmLabel(case57({ current: gone }), state('suspend')).label,
    ).toBe('Khóa khanh.le 7 ngày');
  });
});

describe('actionRequest (CR-29 A9 seen)', () => {
  it('sends what the admin saw', () => {
    expect(
      actionRequest(case57(), {
        action: 'suspend',
        duration: 'permanent',
        reason: 'cheating',
        deleteMessage: true,
        message: 'Lần sau sẽ khóa lâu hơn.',
      }),
    ).toEqual({
      action: 'suspend',
      seen: { report_count: 2, message_exists: true },
      note: null,
      reason: 'cheating',
      message: 'Lần sau sẽ khóa lâu hơn.',
      duration: 'permanent',
      delete_message: true,
    });
    expect(actionRequest(case57(), { action: 'dismiss', note: '#23' })).toEqual(
      {
        action: 'dismiss',
        seen: { report_count: 2, message_exists: true },
        note: '#23',
      },
    );
  });
});

describe('durationNote (REQ-ADMIN-03 AC9)', () => {
  const account = case57().subject_account!;

  it('a lock with an end: the new one replaces it', () => {
    expect(
      durationNote(
        {
          ...account,
          suspension: { until: '2026-10-20T02:00:00Z', reason: 'spam' },
        },
        '7d',
        NOW,
      ),
    ).toEqual({
      tone: 'info',
      text: 'khanh.le đang bị khóa tới 20/10/2026 09:00. Khóa mới thay thời hạn này.',
    });
  });

  it('a permanent lock: warning with the expected end from now', () => {
    expect(
      durationNote(
        { ...account, suspension: { until: null, reason: 'spam' } },
        '7d',
        NOW,
      ),
    ).toEqual({
      tone: 'warning',
      text: 'khanh.le đang bị khóa vĩnh viễn. Khóa 7 ngày sẽ thay thế và mở khóa vào 26/10/2026 21:46.',
    });
  });

  it('not locked, or the lock ran out: nothing', () => {
    expect(durationNote(account, '7d', NOW)).toBeNull();
    expect(
      durationNote(
        {
          ...account,
          suspension: { until: '2026-10-01T00:00:00Z', reason: null },
        },
        '7d',
        NOW,
      ),
    ).toBeNull();
  });
});

describe('receipt (C-50)', () => {
  it('says who did what, the deletion last', () => {
    const r = {
      by: { kind: 'admin' as const, id: '1', name: 'Hiếu' },
      via: 'admin' as const,
      at: '2026-10-19T14:46:00Z',
      actions: [
        { type: 'delete_message' as const },
        {
          type: 'suspend' as const,
          duration: '7d' as const,
          until: '2026-10-26T14:46:00Z',
        },
      ],
      reason: 'cheating' as const,
      message: 'Lần sau sẽ khóa lâu hơn.',
      note: 'Tái phạm sau #23',
      audit_log_id: '99',
    };
    expect(receiptSentence(case57(), r)).toBe(
      'Hiếu đã khóa khanh.le 7 ngày và xóa tin',
    );
    expect(receiptFacts(r)).toEqual({
      at: '19/10/2026 21:46',
      reason: 'Gian lận học tập',
      message: '“Lần sau sẽ khóa lâu hơn.”',
      note: 'Tái phạm sau #23',
    });
  });

  it('a moderator: only "Lúc"', () => {
    const r = {
      by: { kind: 'moderator' as const, id: '5', username: 'binh.tran' },
      via: 'reports' as const,
      at: '2026-10-19T14:44:00Z',
      actions: [{ type: 'dismiss' as const }],
      reason: null,
      message: null,
      note: null,
      audit_log_id: null,
    };
    expect(receiptSentence(case57(), r)).toBe(
      'Người quản lý server binh.tran đã bỏ qua',
    );
    expect(receiptFacts(r)).toEqual({ at: '19/10/2026 21:44' });
  });
});

describe('helpers', () => {
  it('nextCase walks the frozen queue', () => {
    expect(nextCase([52, 57, 58], 57)).toBe(58);
    expect(nextCase([52, 57], 57)).toBeNull();
    expect(nextCase(undefined, 57)).toBeUndefined();
  });

  it('noteParts finds the case codes', () => {
    expect(noteParts('Tái phạm sau #23, cùng #64.')).toEqual([
      { text: 'Tái phạm sau ' },
      { caseNo: 23, text: '#23' },
      { text: ', cùng ' },
      { caseNo: 64, text: '#64' },
      { text: '.' },
    ]);
  });

  it('listText', () => {
    expect(listText(['A'])).toBe('A');
    expect(listText(['A', 'B', 'C'])).toBe('A, B và C');
  });
});

describe('C-56 historyTitle', () => {
  const item = {
    id: '1',
    at: '2026-10-19T13:00:00Z',
    admin: null,
    case_no: null,
    duration: null,
    message_deleted: false,
    reason: null,
    message: null,
    note: null,
    server_name: null,
  };
  it('names the action, the lock length and a deleted message', () => {
    expect(
      historyTitle({
        ...item,
        action: 'USER_SUSPEND',
        duration: '7d',
        message_deleted: true,
      }),
    ).toBe('Khóa tài khoản 7 ngày, xóa tin');
    expect(
      historyTitle({ ...item, action: 'USER_SUSPEND', duration: 'permanent' }),
    ).toBe('Khóa tài khoản vĩnh viễn');
    expect(historyTitle({ ...item, action: 'PROFILE_RESET' })).toBe(
      'Đặt lại hồ sơ',
    );
  });
});

describe('changedParts / server pending deletion', () => {
  it('a renamed server: "tên"; one the Owner deleted notes it under Gỡ server', () => {
    const d = serverCase({
      current: {
        kind: 'server',
        changed: true,
        server: { name: 'Thư viện K22', icon_url: null, member_count: 43 },
        owner: null,
        deleted_at: '2026-10-19T04:20:00Z',
        removed_at: null,
      },
    });
    expect(changedParts(d)).toEqual(['tên']);
    expect(caseActions(d).find((a) => a.id === 'remove_server')?.note).toBe(
      'Server đang chờ xóa; gỡ thì Owner không khôi phục được nữa.',
    );
  });
});

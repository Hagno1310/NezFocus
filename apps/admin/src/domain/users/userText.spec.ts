import { initialDecision } from '../../shared/ui/decision/decisionState';
import { historyItem, vuDang } from './userFixture';
import {
  changedNotice,
  openCasesNote,
  ownerSentence,
  seenOf,
  statusCell,
  statusStrip,
  userActions,
  userConfirmLabel,
  userHistoryTitle,
  userReceiptSentence,
} from './userText';

const LOCK = { until: '2026-10-26T14:46:00Z', reason: 'cheating' as const };

describe('status (S-ADM-USR-01, 02)', () => {
  it('a lock shows before a pending deletion; dates in Vietnam time', () => {
    expect(statusCell(vuDang())).toEqual({ text: 'Hoạt động' });
    expect(statusCell(vuDang({ suspension: LOCK }))).toEqual({
      kind: 'suspended',
      text: 'Bị khóa tới 26/10/2026',
    });
    expect(
      statusCell(
        vuDang({
          account_status: 'pending_deletion',
          deletion_at: '2026-11-01T02:00:00Z',
          suspension: { until: null, reason: 'spam' },
        }),
      ),
    ).toEqual({ kind: 'banned', text: 'Bị khóa vĩnh viễn' });
    expect(
      statusStrip(
        vuDang({
          account_status: 'pending_deletion',
          deletion_at: '2026-11-01T02:00:00Z',
        }),
      ),
    ).toEqual({ value: 'Chờ xóa tới 01/11/2026', sub: 'lúc 09:00' });
    expect(statusStrip(vuDang({ suspension: LOCK }))).toEqual({
      value: 'Bị khóa tới 26/10/2026',
      sub: 'lúc 21:46',
    });
  });

  it('seen carries the lock as shown (AC5)', () => {
    expect(seenOf(vuDang({ suspension: LOCK }))).toEqual({
      account_status: 'active',
      suspended: true,
      suspended_until: LOCK.until,
    });
  });
});

describe('panel (spec W2 "Panel — lựa chọn theo trạng thái")', () => {
  it('locked: Mở khóa first; pending deletion: reset greyed with its line', () => {
    expect(userActions(vuDang()).map((a) => a.label)).toEqual([
      'Khóa tài khoản',
      'Đặt lại hồ sơ',
    ]);
    expect(
      userActions(vuDang({ suspension: LOCK })).map((a) => a.label),
    ).toEqual(['Mở khóa', 'Khóa tài khoản', 'Đặt lại hồ sơ']);
    const pending = userActions(vuDang({ account_status: 'pending_deletion' }));
    expect(pending[1]).toMatchObject({
      id: 'reset_profile',
      disabledReason: 'Hồ sơ bị xóa cùng tài khoản.',
    });
  });

  it('the button names the consequence', () => {
    const state = (over: object) => ({ ...initialDecision(), ...over });
    expect(userConfirmLabel('vu.dang', state({})).label).toBe(
      'Chọn một hành động',
    );
    expect(
      userConfirmLabel(
        'vu.dang',
        state({ action: 'suspend', duration: '30d' }),
      ),
    ).toEqual({ label: 'Khóa vu.dang 30 ngày', tone: 'danger' });
    expect(
      userConfirmLabel(
        'vu.dang',
        state({ action: 'suspend', duration: 'permanent' }),
      ).label,
    ).toBe('Khóa vĩnh viễn vu.dang');
    expect(
      userConfirmLabel('khanh.le', state({ action: 'unsuspend' })),
    ).toMatchObject({ label: 'Mở khóa khanh.le', tone: 'primary' });
  });

  it('Q10: says which open cases stay open', () => {
    expect(openCasesNote(vuDang(), 'suspend')).toBe(
      'Khóa từ đây không đóng 2 việc đang chờ về vu.dang (#60, #68).',
    );
    expect(openCasesNote(vuDang(), 'reset_profile')).toBe(
      'Đặt lại hồ sơ từ đây không đóng 2 việc đang chờ về vu.dang (#60, #68).',
    );
    expect(openCasesNote(vuDang({ open_reports: [] }), 'suspend')).toBeNull();
    expect(openCasesNote(vuDang(), 'unsuspend')).toBeNull();
  });

  it('C6: one, three, or more servers in the permanent-lock dialog', () => {
    const s = (...names: string[]) => names.map((name) => ({ name }));
    expect(ownerSentence('vu.dang', s('Soi kèo bóng đá'))).toBe(
      'vu.dang là Owner của Soi kèo bóng đá. Quyền Owner tự chuyển cho thành viên có vai trò cao nhất, và không trả lại khi mở khóa.',
    );
    expect(ownerSentence('vu.dang', s('A', 'B'))).toMatch(
      /^vu\.dang là Owner của 2 server: A, B\. /,
    );
    expect(ownerSentence('vu.dang', s('A', 'B', 'C', 'D', 'E', 'F'))).toMatch(
      /^vu\.dang là Owner của 6 server: A, B, C và 3 server khác\. /,
    );
    expect(ownerSentence('vu.dang', [])).toBeNull();
  });
});

describe('history and receipt', () => {
  it('names the server removed and the unlock', () => {
    expect(
      userHistoryTitle(
        historyItem({
          action: 'SERVER_REMOVE',
          server_name: 'Chợ tài liệu K22',
        }),
        'Gỡ server',
      ),
    ).toBe('Gỡ server Chợ tài liệu K22');
    expect(
      userHistoryTitle(historyItem({ action: 'USER_UNSUSPEND' }), 'x'),
    ).toBe('Mở khóa');
    expect(
      userReceiptSentence(
        'Hiếu',
        'vu.dang',
        historyItem({ action: 'USER_SUSPEND', duration: '30d' }),
      ),
    ).toBe('Hiếu đã khóa vu.dang 30 ngày');
  });
});

describe('changedNotice (40910)', () => {
  const lockedBy = (id: string, name: string) =>
    vuDang({
      suspension: { until: '2026-10-26T14:57:00Z', reason: 'scam' },
      history: [
        historyItem({
          action: 'USER_SUSPEND',
          admin: { id, name },
          duration: '7d',
        }),
      ],
    });

  it('A1: another admin locked them; B2: you did, in another tab', () => {
    expect(changedNotice(seenOf(vuDang()), lockedBy('2', 'Trâm'), '1')).toEqual(
      {
        text: 'Trâm vừa khóa vu.dang tới 26/10/2026 lúc 21:57. Khóa tiếp sẽ thay thời hạn đó.',
        warning: true,
      },
    );
    expect(
      changedNotice(seenOf(vuDang()), lockedBy('1', 'Hiếu'), '1').text,
    ).toBe('Bạn đã khóa vu.dang ở tab khác.');
  });

  it('D1: the lock ran out before the unlock', () => {
    const seen = seenOf(
      vuDang({ suspension: { until: '2026-10-26T14:46:00Z', reason: 'spam' } }),
    );
    expect(
      changedNotice(
        seen,
        vuDang({ history: [historyItem({ action: 'USER_SUSPEND' })] }),
        '1',
      ),
    ).toEqual({
      text: 'Khóa đã hết hạn lúc 21:46, không cần mở khóa.',
      warning: false,
    });
  });
});

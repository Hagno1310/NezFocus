import type { AdminAuditItem } from '@nezfocus/shared';
import { checkDays } from '../../shared/ui/inputs/dateRange';
import { auditRows } from './auditFixture';
import {
  actionText,
  actorOptions,
  auditParams,
  auditViewOf,
  detailText,
  entryOf,
  rangeText,
  targetView,
} from './auditText';

const A = auditRows('A');
const at = (time: string) => A.find((r) => r.at === time)!;
const vn = (s: string) => new Date(`${s}:00+07:00`).toISOString();

describe('the log rows of thế giới A (spec W3)', () => {
  it('has 59 rows, newest first', () => {
    expect(A).toHaveLength(59);
    expect(A[0]!.at > A[1]!.at).toBe(true);
  });

  it('AC4: one row for a 7-day lock that deleted the message', () => {
    const row = at(vn('2026-10-19T21:46'));
    expect(actionText(row)).toBe('Khóa tài khoản 7 ngày, xóa tin');
    expect(detailText(row)).toBe(
      'Khóa tới 26/10/2026 lúc 21:46. Đã xóa tin bị báo cáo, đóng 2 báo cáo.',
    );
  });

  it.each([
    [
      '2026-10-19T21:58',
      'Khóa tài khoản 30 ngày',
      'Khóa tới 18/11/2026 lúc 21:58.',
    ],
    ['2026-10-17T11:30', 'Khóa tài khoản vĩnh viễn', 'Khóa vĩnh viễn.'],
    [
      '2026-10-17T10:20',
      'Khóa tài khoản 1 ngày',
      'Khóa tới 18/10/2026 lúc 10:20. Đóng 1 báo cáo.',
    ],
    [
      '2026-10-19T21:48',
      'Gỡ server',
      '41 thành viên mất server. Đóng 3 báo cáo.',
    ],
    ['2026-10-18T20:05', 'Xóa tin', 'Đóng 1 báo cáo.'],
    [
      '2026-10-05T08:40',
      'Đặt mật khẩu mới',
      'Thu hồi mọi phiên của tài khoản này.',
    ],
    [
      '2026-08-30T09:00',
      'Tạo admin',
      'Email hieupt1003@gmail.com, tên “Hiếu”.',
    ],
  ])('%s: "%s" · "%s"', (time, action, detail) => {
    const row = at(vn(time));
    expect(actionText(row)).toBe(action);
    expect(detailText(row)).toBe(detail);
  });

  it('reads the automatic Owner transfer of thế giới L', () => {
    const auto = auditRows('L').find((r) => r.actor.kind === 'system')!;
    expect(detailText(auto)).toBe(
      'Từ vu.dang sang trang.vo khi khóa vĩnh viễn vu.dang.',
    );
  });

  it('reads the rename of thế giới M with the old and new names', () => {
    const rename = auditRows('M').find((r) => r.action === 'ADMIN_RENAME')!;
    expect(detailText(rename)).toBe('Từ “Trâm” sang “Nguyễn Ngọc Trâm”.');
  });
});

describe('targetView', () => {
  const base = A[0]!;
  const target = (t: AdminAuditItem['target'], action = base.action) =>
    targetView({ ...base, action, target: t });

  it('links an account; a dismissed profile report reads "Hồ sơ của …"', () => {
    expect(
      target({ type: 'user', id: '7', username: 'khanh.le', profile: false }),
    ).toEqual({ icon: 'user', text: 'khanh.le', href: '/users/7' });
    expect(
      target({ type: 'user', id: '7', username: 'quan.ng', profile: true })
        .text,
    ).toBe('Hồ sơ của quan.ng');
  });

  it('names a purged account "Tài khoản đã bị xóa", no link', () => {
    expect(
      target({ type: 'user', id: '7', username: null, profile: false }),
    ).toEqual({ icon: 'user-x', text: 'Tài khoản đã bị xóa', href: null });
    expect(
      target({ type: 'message', id: '9', author_id: '7', author: null }),
    ).toEqual({
      icon: 'message',
      text: 'Tin của tài khoản đã bị xóa',
      href: null,
    });
  });

  it('keeps a purged server by name without a link; an admin is an email, never a link', () => {
    expect(
      target({ type: 'server', id: '5', name: 'Bỏ hoang', link: false }),
    ).toEqual({ icon: 'server', text: 'Bỏ hoang', href: null });
    expect(
      target({ type: 'admin', id: '2', email: 'tramnguyen.ops@gmail.com' }),
    ).toEqual({ icon: 'admin', text: 'tramnguyen.ops@gmail.com', href: null });
  });
});

describe('filters from the URL', () => {
  const view = (f: Record<string, string | string[]>) => auditViewOf(f);

  it('drops a bad value for the default (REQ-ADMIN-06)', () => {
    expect(
      view({
        actor: 'moderator',
        action: ['USER_SUSPEND', 'VIEW'],
        range: '1y',
        from: '2026-02-30',
        to: '2026-03-01',
      }),
    ).toEqual({
      actor: 'all',
      action: ['USER_SUSPEND'],
      range: 'all',
      from: '',
      to: '',
    });
    expect(view({ from: '2026-09-30', to: '2026-09-01' }).from).toBe('');
    expect(entryOf('abc')).toBeUndefined();
    expect(entryOf('10057')).toBe('10057');
  });

  it('sends a range or two days, and the entry', () => {
    const v = view({ actor: 'cli', from: '2026-09-01', to: '2026-09-30' });
    expect(auditParams(v, 1, 50, '10040')).toEqual({
      actor: 'cli',
      from: '2026-09-01',
      to: '2026-09-30',
      entry: '10040',
      page: 1,
      page_size: 50,
    });
    expect(auditParams(view({ range: '7d' }), 2, 25)).toEqual({
      range: '7d',
      page: 2,
      page_size: 25,
    });
  });

  it('writes the time as the button shows it (frame JVcBH)', () => {
    expect(rangeText(view({}))).toBe('Mọi lúc');
    expect(rangeText(view({ range: '30d' }))).toBe('30 ngày qua');
    expect(rangeText(view({ from: '2026-09-01', to: '2026-09-30' }))).toBe(
      '01/09 – 30/09/2026',
    );
    expect(rangeText(view({ from: '2025-12-20', to: '2026-01-05' }))).toBe(
      '20/12/2025 – 05/01/2026',
    );
    expect(rangeText(view({ from: '2026-09-01', to: '2026-09-01' }))).toBe(
      '01/09/2026',
    );
  });
});

describe('the "Người làm" menu (frames E5GdO, L3TF3R)', () => {
  it('lists admins in Vietnamese order, the disabled ones marked, then the CLI and the system', () => {
    const options = actorOptions([
      { id: '5', name: 'Triết', disabled: true },
      { id: '4', name: 'Trí', disabled: false },
      { id: '2', name: 'Trâm', disabled: false },
      { id: '3', name: 'Trang', disabled: false },
    ]);
    expect(options.map((o) => o.label)).toEqual([
      'Tất cả',
      'Trang',
      'Trâm',
      'Trí',
      'Triết',
      'Người vận hành (CLI)',
      'Tự động',
    ]);
    expect(options[4]).toMatchObject({
      value: 'admin:5',
      group: 'Admin',
      suffix: '(đã vô hiệu hóa)',
    });
  });
});

describe('checkDays (C-45 date-invalid)', () => {
  it('says nothing until a field is typed out', () => {
    expect(checkDays('01/09', '')).toEqual({
      fromError: null,
      toError: null,
      days: null,
    });
  });

  it('refuses a day that does not exist and an end before the start', () => {
    expect(checkDays('31/09/2026', '').fromError).toBe('Ngày không hợp lệ.');
    expect(checkDays('30/09/2026', '01/09/2026')).toEqual({
      fromError: null,
      toError: 'Ngày kết thúc phải sau ngày bắt đầu.',
      days: null,
    });
  });

  it('takes the same day twice and a day in the future', () => {
    expect(checkDays('01/09/2026', '01/09/2026').days).toEqual({
      from: '2026-09-01',
      to: '2026-09-01',
    });
    expect(checkDays('01/01/2099', '31/12/2099').days).not.toBeNull();
  });
});

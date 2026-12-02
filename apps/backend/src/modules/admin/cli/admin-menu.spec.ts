import {
  AdminAccountError,
  type AdminAccountProblem,
  type AdminAccountsService,
} from '../admin-accounts.service.js';
import type { AdminAccountRow } from '../admin.schema.js';
import {
  adminListText,
  formatVnTime,
  runAdminMenu,
  type MenuIO,
} from './admin-menu.js';

const row = (over: Partial<AdminAccountRow>): AdminAccountRow => ({
  id: 1n,
  email: 'hieupt1003@gmail.com',
  displayName: 'Hiếu',
  passwordHash: 'argon2id-hash',
  disabledAt: null,
  lastLoginAt: null,
  createdAt: new Date('2026-12-01T00:00:00Z'),
  ...over,
});

const HIEU = row({ lastLoginAt: new Date('2026-10-18T13:07:00Z') });
const TRAM = row({
  id: 2n,
  email: 'tram@nezfocus.app',
  displayName: 'Trâm',
  disabledAt: new Date('2026-11-01T00:00:00Z'),
});

// Answers in order. input / password take answers until `check` accepts one, like the real
// prompt asking again; every rejection is kept in `errors`.
const scriptedIO = (answers: unknown[]) => {
  const printed: string[] = [];
  const errors: string[] = [];
  const asked: string[] = [];
  const next = () => {
    if (!answers.length) throw new Error('menu asked more than the script');
    return answers.shift();
  };
  const until = async (
    check: (v: string) => Promise<string | null> | string | null,
  ) => {
    for (;;) {
      const value = next() as string;
      const error = await check(value);
      if (!error) return value;
      errors.push(error);
    }
  };
  const io: MenuIO = {
    menu: async (message, choices) => {
      asked.push(message);
      const key = next() as string;
      return choices.find((c) => c.key === key)!.value;
    },
    pickAdmin: async (message, choices) => {
      asked.push(message);
      const email = next() as string;
      return choices.find((c) => c.email === email)!.value;
    },
    input: (message, check) => {
      asked.push(message);
      return until(check);
    },
    password: (message, check) => {
      asked.push(message);
      return until(check);
    },
    confirm: async (message) => {
      asked.push(message);
      return next() as boolean;
    },
    print: (text) => printed.push(text),
  };
  return { io, printed, errors, asked, left: answers };
};

const fakeService = (admins: AdminAccountRow[] = [HIEU, TRAM]) => {
  const calls: unknown[][] = [];
  const service = {
    list: async () => admins,
    emailProblem: async (email: string): Promise<AdminAccountProblem | null> =>
      email === HIEU.email ? { code: 'EMAIL_TAKEN' } : null,
    nameProblem: async (name: string, self?: bigint) =>
      name.toLowerCase() === 'hiếu' && self !== HIEU.id
        ? { code: 'NAME_TAKEN' as const }
        : null,
    passwordProblem: (pw: string) =>
      pw.length < 8
        ? { code: 'PASSWORD_RULES' as const, issues: ['TOO_SHORT' as const] }
        : null,
    create: async (input: {
      email: string;
      displayName: string;
      password: string;
    }) => {
      calls.push(['create', input]);
      return row({
        id: 3n,
        email: input.email,
        displayName: input.displayName,
      });
    },
    setPassword: async (id: bigint, pw: string) => {
      calls.push(['setPassword', id, pw]);
    },
    rename: async (id: bigint, name: string) => {
      calls.push(['rename', id, name]);
    },
    setDisabled: async (id: bigint, disabled: boolean) => {
      calls.push(['setDisabled', id, disabled]);
    },
  } as unknown as AdminAccountsService;
  return { service, calls };
};

describe('admin CLI menu (SRS 4.11)', () => {
  it('shows the six items and goes back to the menu after each job; 0 quits', async () => {
    const { service } = fakeService();
    const s = scriptedIO(['1', '', '1', '', '0']);
    await runAdminMenu(s.io, service);
    expect(s.asked).toEqual([
      'NezFocus · Quản lý tài khoản admin',
      'Lọc theo email (Enter: xem tất cả)',
      'NezFocus · Quản lý tài khoản admin',
      'Lọc theo email (Enter: xem tất cả)',
      'NezFocus · Quản lý tài khoản admin',
    ]);
    expect(s.printed).toHaveLength(2);
    expect(s.left).toEqual([]);
  });

  it('1. lists email, name, status and last sign-in in Vietnam time, never the password', () => {
    const text = adminListText([HIEU, TRAM]);
    expect(text.split('\n')).toEqual([
      'Email                 Tên   Trạng thái      Đăng nhập lần cuối',
      'hieupt1003@gmail.com  Hiếu  Đang hoạt động  18/10/2026 20:07',
      'tram@nezfocus.app     Trâm  Đã vô hiệu hóa  Chưa đăng nhập',
    ]);
    expect(text).not.toContain('argon2id');
    expect(adminListText([])).toBe('Chưa có tài khoản admin nào.');
    expect(formatVnTime(new Date('2026-12-31T17:30:00Z'))).toBe(
      '01/01/2027 00:30',
    );
  });

  it('1. typing part of an email filters the list (SRS 4.11)', async () => {
    const { service } = fakeService();
    const s = scriptedIO(['1', ' TRAM ', '1', 'binh', '0']);
    await runAdminMenu(s.io, service);
    expect(s.printed[0]!.split('\n')).toHaveLength(2);
    expect(s.printed[0]).toContain('tram@nezfocus.app');
    expect(s.printed[0]).not.toContain('hieupt1003@gmail.com');
    expect(s.printed[1]).toBe('Không có admin nào có email chứa “binh”.');
  });

  it('2. create: a taken email or name is asked again, the password twice by DEC-37', async () => {
    const { service, calls } = fakeService();
    const s = scriptedIO([
      '2',
      'hieupt1003@gmail.com',
      'binh@nezfocus.app',
      'hiếu',
      'Bình',
      'ngan',
      'Quantri@2026',
      'Quantri@2027',
      'Quantri@2026',
      '0',
    ]);
    await runAdminMenu(s.io, service);
    expect(s.errors).toEqual([
      'Email này đã là tài khoản của một admin khác.',
      'Tên này trùng với một admin khác (không phân biệt hoa thường).',
      'Mật khẩu cần: ít nhất 8 ký tự.',
      'Hai lần nhập không khớp.',
    ]);
    expect(calls).toEqual([
      [
        'create',
        {
          email: 'binh@nezfocus.app',
          displayName: 'Bình',
          password: 'Quantri@2026',
        },
      ],
    ]);
    expect(s.printed).toEqual(['Đã tạo admin binh@nezfocus.app (“Bình”).']);
  });

  it('3. a new password for the picked account says every session ended', async () => {
    const { service, calls } = fakeService();
    const s = scriptedIO([
      '3',
      'tram@nezfocus.app',
      'Moi@matkhau1',
      'Moi@matkhau1',
      '0',
    ]);
    await runAdminMenu(s.io, service);
    expect(s.asked).toContain('Mật khẩu mới');
    expect(calls).toEqual([['setPassword', 2n, 'Moi@matkhau1']]);
    expect(s.printed[0]).toBe(
      'Đã đặt mật khẩu mới cho tram@nezfocus.app. Mọi phiên đăng nhập của tài khoản này đã bị thu hồi.',
    );
  });

  it('4. rename: a name another admin holds is asked again; its own name in other case is fine', async () => {
    const { service, calls } = fakeService();
    const s = scriptedIO([
      '4',
      'tram@nezfocus.app',
      'Hiếu',
      'Trâm Lê',
      '4',
      'hieupt1003@gmail.com',
      'HIẾU',
      '0',
    ]);
    await runAdminMenu(s.io, service);
    expect(s.errors).toEqual([
      'Tên này trùng với một admin khác (không phân biệt hoa thường).',
    ]);
    expect(calls).toEqual([
      ['rename', 2n, 'Trâm Lê'],
      ['rename', 1n, 'HIẾU'],
    ]);
    expect(s.printed[0]).toBe('Đã đổi tên: “Trâm” → “Trâm Lê”.');
  });

  it('5. disable asks first and does nothing when refused; a disabled one is enabled again', async () => {
    const { service, calls } = fakeService();
    const s = scriptedIO([
      '5',
      'hieupt1003@gmail.com',
      false,
      '5',
      'hieupt1003@gmail.com',
      true,
      '5',
      'tram@nezfocus.app',
      true,
      '0',
    ]);
    await runAdminMenu(s.io, service);
    expect(s.asked).toContain(
      'Vô hiệu hóa hieupt1003@gmail.com? Mọi phiên đăng nhập của tài khoản này sẽ bị thu hồi. Tài khoản không bị xóa.',
    );
    expect(s.asked).toContain('Bật lại tram@nezfocus.app?');
    expect(calls).toEqual([
      ['setDisabled', 1n, true],
      ['setDisabled', 2n, false],
    ]);
    expect(s.printed).toEqual([
      'Đã vô hiệu hóa hieupt1003@gmail.com.',
      'Đã bật lại tram@nezfocus.app.',
    ]);
  });

  it('a clash found only when saving is shown and the menu comes back', async () => {
    const { service } = fakeService();
    service.rename = async () => {
      throw new AdminAccountError({ code: 'NAME_TAKEN' });
    };
    const s = scriptedIO(['4', 'tram@nezfocus.app', 'Trâm Lê', '0']);
    await runAdminMenu(s.io, service);
    expect(s.printed).toEqual([
      'Tên này trùng với một admin khác (không phân biệt hoa thường).',
    ]);
  });

  it('no admin yet: picking says so and goes back to the menu', async () => {
    const { service } = fakeService([]);
    const s = scriptedIO(['3', '0']);
    await runAdminMenu(s.io, service);
    expect(s.printed).toEqual(['Chưa có tài khoản admin nào.']);
  });
});

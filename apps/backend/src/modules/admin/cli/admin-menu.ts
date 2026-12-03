import type { PasswordIssue } from '@nezfocus/shared';
import {
  AdminAccountError,
  type AdminAccountProblem,
  type AdminAccountsService,
} from '../admin-accounts.service.js';
import type { AdminAccountRow } from '../admin.schema.js';

export type MenuChoice<T> = { key: string; name: string; value: T };

// The terminal side, kept thin so the menu logic runs in unit tests (inquirer-io.ts is the real one).
export interface MenuIO {
  // Arrow keys or the typed number.
  menu<T>(message: string, choices: MenuChoice<T>[]): Promise<T>;
  // Typing filters by email.
  pickAdmin(
    message: string,
    choices: { name: string; email: string; value: AdminAccountRow }[],
  ): Promise<AdminAccountRow>;
  // `check` returns the error to show and asks again, or null to accept.
  input(
    message: string,
    check: (value: string) => Promise<string | null>,
    initial?: string,
  ): Promise<string>;
  // Hidden while typed.
  password(
    message: string,
    check: (value: string) => string | null,
  ): Promise<string>;
  confirm(message: string): Promise<boolean>;
  print(text: string): void;
}

type Action = 'list' | 'create' | 'password' | 'rename' | 'toggle' | 'exit';

// SRS 4.11 › "Quản lý tài khoản admin — menu CLI".
const MENU: MenuChoice<Action>[] = [
  { key: '1', name: 'Xem danh sách admin', value: 'list' },
  { key: '2', name: 'Tạo admin', value: 'create' },
  { key: '3', name: 'Đặt mật khẩu mới', value: 'password' },
  { key: '4', name: 'Đổi tên hiển thị', value: 'rename' },
  { key: '5', name: 'Vô hiệu hóa / bật lại', value: 'toggle' },
  { key: '0', name: 'Thoát', value: 'exit' },
];

const PASSWORD_RULES: Record<PasswordIssue, string> = {
  TOO_SHORT: 'ít nhất 8 ký tự',
  TOO_LONG: 'tối đa 128 ký tự',
  MISSING_UPPERCASE: 'chữ hoa (A–Z)',
  MISSING_LOWERCASE: 'chữ thường (a–z)',
  MISSING_DIGIT: 'chữ số (0–9)',
  MISSING_SPECIAL: 'ký tự đặc biệt (!@#…)',
  SAME_AS_PERSONAL_INFO: 'khác email',
};

export const problemText = (problem: AdminAccountProblem): string => {
  switch (problem.code) {
    case 'EMAIL_INVALID':
      return 'Email chưa đúng định dạng.';
    case 'EMAIL_TAKEN':
      return 'Email này đã là tài khoản của một admin khác.';
    case 'NAME_INVALID':
      return 'Tên hiển thị cần từ 1 đến 64 ký tự.';
    case 'NAME_TAKEN':
      return 'Tên này trùng với một admin khác (không phân biệt hoa thường).';
    case 'PASSWORD_RULES':
      return `Mật khẩu cần: ${problem.issues.map((i) => PASSWORD_RULES[i]).join(', ')}.`;
    case 'NOT_FOUND':
      return 'Không còn tài khoản này.';
  }
};

const VN_TIME = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Ho_Chi_Minh',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

// SRS 4.11: Vietnam time, always with the year — "18/10/2026 20:07".
export const formatVnTime = (at: Date) => VN_TIME.format(at).replace(',', '');

const status = (a: AdminAccountRow) =>
  a.disabledAt ? 'Đã vô hiệu hóa' : 'Đang hoạt động';

// Item 1: email, name, status, last sign-in; never the password.
export const adminListText = (admins: AdminAccountRow[]): string => {
  if (!admins.length) return 'Chưa có tài khoản admin nào.';
  const rows = [
    ['Email', 'Tên', 'Trạng thái', 'Đăng nhập lần cuối'],
    ...admins.map((a) => [
      a.email,
      a.displayName,
      status(a),
      a.lastLoginAt ? formatVnTime(a.lastLoginAt) : 'Chưa đăng nhập',
    ]),
  ];
  const widths = rows[0]!.map((_, col) =>
    Math.max(...rows.map((r) => [...r[col]!].length)),
  );
  return rows
    .map((r) =>
      r
        .map((cell, col) => cell + ' '.repeat(widths[col]! - [...cell].length))
        .join('  ')
        .trimEnd(),
    )
    .join('\n');
};

export async function runAdminMenu(
  io: MenuIO,
  admins: AdminAccountsService,
): Promise<void> {
  const problemOf = async (p: Promise<AdminAccountProblem | null>) => {
    const problem = await p;
    return problem && problemText(problem);
  };

  // Typed twice, checked against DEC-37 before the second one.
  const newPassword = async (label: string) => {
    const password = await io.password(label, (value) => {
      const problem = admins.passwordProblem(value);
      return problem && problemText(problem);
    });
    await io.password('Nhập lại mật khẩu', (again) =>
      again === password ? null : 'Hai lần nhập không khớp.',
    );
    return password;
  };

  const pick = async (message: string) => {
    const list = await admins.list();
    if (!list.length) {
      io.print('Chưa có tài khoản admin nào.');
      return null;
    }
    return io.pickAdmin(
      message,
      list.map((a) => ({
        name: `${a.email} · ${a.displayName} · ${status(a)}`,
        email: a.email,
        value: a,
      })),
    );
  };

  const actions: Record<Exclude<Action, 'exit'>, () => Promise<void>> = {
    // SRS 4.11 › menu CLI: "1. Xem danh sách admin … gõ để lọc theo email".
    list: async () => {
      const typed = await io.input(
        'Lọc theo email (Enter: xem tất cả)',
        async () => null,
      );
      const q = typed.trim().toLowerCase();
      const all = await admins.list();
      const shown = q ? all.filter((a) => a.email.includes(q)) : all;
      io.print(
        q && all.length && !shown.length
          ? `Không có admin nào có email chứa “${typed.trim()}”.`
          : adminListText(shown),
      );
    },

    create: async () => {
      const email = await io.input('Email', (v) =>
        problemOf(admins.emailProblem(v)),
      );
      const displayName = await io.input('Tên hiển thị', (v) =>
        problemOf(admins.nameProblem(v)),
      );
      const password = await newPassword('Mật khẩu');
      const created = await admins.create({ email, displayName, password });
      io.print(`Đã tạo admin ${created.email} (“${created.displayName}”).`);
    },

    password: async () => {
      const admin = await pick('Đặt mật khẩu mới cho');
      if (!admin) return;
      await admins.setPassword(admin.id, await newPassword('Mật khẩu mới'));
      io.print(
        `Đã đặt mật khẩu mới cho ${admin.email}. Mọi phiên đăng nhập của tài khoản này đã bị thu hồi.`,
      );
    },

    rename: async () => {
      const admin = await pick('Đổi tên hiển thị của');
      if (!admin) return;
      const name = await io.input(
        'Tên hiển thị mới',
        (v) => problemOf(admins.nameProblem(v, admin.id)),
        admin.displayName,
      );
      await admins.rename(admin.id, name);
      io.print(`Đã đổi tên: “${admin.displayName}” → “${name.trim()}”.`);
    },

    toggle: async () => {
      const admin = await pick('Vô hiệu hóa / bật lại');
      if (!admin) return;
      const disable = !admin.disabledAt;
      const sure = await io.confirm(
        disable
          ? `Vô hiệu hóa ${admin.email}? Mọi phiên đăng nhập của tài khoản này sẽ bị thu hồi. Tài khoản không bị xóa.`
          : `Bật lại ${admin.email}?`,
      );
      if (!sure) return;
      await admins.setDisabled(admin.id, disable);
      io.print(
        disable
          ? `Đã vô hiệu hóa ${admin.email}.`
          : `Đã bật lại ${admin.email}.`,
      );
    },
  };

  for (;;) {
    const action = await io.menu('NezFocus · Quản lý tài khoản admin', MENU);
    if (action === 'exit') return;
    try {
      await actions[action]();
    } catch (err) {
      // Someone else changed the same account meanwhile: say so and go back to the menu.
      if (!(err instanceof AdminAccountError)) throw err;
      io.print(problemText(err.problem));
    }
  }
}

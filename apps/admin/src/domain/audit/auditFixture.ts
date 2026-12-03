import type {
  AdminAccountList,
  AdminAuditAction,
  AdminAuditActor,
  AdminAuditDetails,
  AdminAuditItem,
  AdminAuditTarget,
  ReportReason,
  SuspensionDuration,
} from '@nezfocus/shared';

// Spec W3 › "Nhật ký — các dòng": thế giới A (59 rows, 19/10/2026 22:10), and the edge worlds
// K (many admins), L (an automatic Owner transfer), M (an admin renamed), H (long names).
export type AuditWorld = 'A' | 'K' | 'L' | 'M' | 'H';

export const AUDIT_TODAY = '2026-10-19';

const HIEU: AdminAuditActor = { kind: 'admin', id: '1', name: 'Hiếu' };
const TRAM: AdminAuditActor = { kind: 'admin', id: '2', name: 'Trâm' };
const CLI: AdminAuditActor = { kind: 'cli' };

const USER_IDS: Record<string, string> = {
  'vu.dang': '501',
  'nam.ho': '502',
  'khanh.le': '503',
  'tailieu.giare99': '504',
  'phong.vu': '505',
  'quan.ng': '506',
  'giang.vo': '507',
  'kiet.ngo': '508',
  'phuc.le': '509',
  'minh.do': '510',
  'trang.vo': '511',
};
const SERVER_IDS: Record<string, string> = {
  'Soi kèo bóng đá': '601',
  'Chợ tài liệu K22': '602',
  'CLB Guitar PTIT': '603',
};

const user = (username: string, profile = false): AdminAuditTarget => ({
  type: 'user',
  id: USER_IDS[username]!,
  username,
  profile,
});
let nextMessage = 700;
const msg = (author: string): AdminAuditTarget => ({
  type: 'message',
  id: String(nextMessage++),
  author_id: USER_IDS[author]!,
  author,
});
const server = (name: string): AdminAuditTarget => ({
  type: 'server',
  id: SERVER_IDS[name]!,
  name,
  link: true,
});
const admin = (email: string): AdminAuditTarget => ({
  type: 'admin',
  id: email.startsWith('tram') ? '2' : '1',
  email,
});

const NO_DETAILS: AdminAuditDetails = {
  until: null,
  previous_until: null,
  reports_closed: null,
  members_lost: null,
  from_owner: null,
  to_owner: null,
  old_name: null,
  new_name: null,
  email: null,
  display_name: null,
};

const vn = (day: string, time: string) =>
  new Date(`${day}T${time}:00+07:00`).toISOString();

type Seed = {
  at: string;
  actor: AdminAuditActor;
  action: AdminAuditAction;
  target: AdminAuditTarget;
  case_no?: number;
  duration?: SuspensionDuration;
  message_deleted?: boolean;
  reason?: ReportReason;
  message?: string;
  note?: string;
  details?: Partial<AdminAuditDetails>;
};

const seed = (s: Seed): Omit<AdminAuditItem, 'id'> => ({
  at: s.at,
  actor: s.actor,
  action: s.action,
  duration: s.duration ?? null,
  message_deleted: s.message_deleted ?? s.action === 'MESSAGE_DELETE',
  target: s.target,
  case_no: s.case_no ?? null,
  reason: s.reason ?? null,
  message: s.message ?? null,
  note: s.note ?? null,
  details: { ...NO_DETAILS, ...s.details },
});

const one = { reports_closed: 1 };

function worldA(): Omit<AdminAuditItem, 'id'>[] {
  nextMessage = 700;
  const rows: Omit<AdminAuditItem, 'id'>[] = [
    seed({
      at: vn('2026-10-19', '22:03'),
      actor: HIEU,
      action: 'SERVER_REMOVE',
      target: server('Soi kèo bóng đá'),
      reason: 'spam',
      message: 'Server quảng bá cá cược không được phép trên NezFocus.',
      details: { members_lost: 12, reports_closed: 0 },
    }),
    seed({
      at: vn('2026-10-19', '21:58'),
      actor: HIEU,
      action: 'USER_SUSPEND',
      target: user('vu.dang'),
      duration: '30d',
      reason: 'scam',
      message:
        'Gửi link cá cược và nhắn riêng lừa chuyển tiền là vi phạm quy tắc.',
      note: 'Còn #60, #68 đang chờ, chưa đóng.',
      details: { until: vn('2026-11-18', '21:58') },
    }),
    seed({
      at: vn('2026-10-19', '21:50'),
      actor: HIEU,
      action: 'PROFILE_RESET',
      target: user('nam.ho'),
      case_no: 55,
      reason: 'spam',
      details: one,
    }),
    seed({
      at: vn('2026-10-19', '21:48'),
      actor: HIEU,
      action: 'SERVER_REMOVE',
      target: server('Chợ tài liệu K22'),
      case_no: 58,
      reason: 'cheating',
      message: 'Server chia sẻ đề thi có đáp án là vi phạm quy tắc học tập.',
      details: { members_lost: 41, reports_closed: 3 },
    }),
    seed({
      at: vn('2026-10-19', '21:46'),
      actor: HIEU,
      action: 'USER_SUSPEND',
      target: user('khanh.le'),
      case_no: 57,
      duration: '7d',
      message_deleted: true,
      reason: 'cheating',
      message:
        'Bán đề thi trong nhóm học là vi phạm quy tắc. Lần sau tài khoản sẽ bị khóa lâu hơn.',
      note: 'Tái phạm sau #23 (đặt lại hồ sơ 10/10). Cùng người với #64.',
      details: { until: vn('2026-10-26', '21:46'), reports_closed: 2 },
    }),
    seed({
      at: vn('2026-10-18', '20:05'),
      actor: HIEU,
      action: 'MESSAGE_DELETE',
      target: msg('vu.dang'),
      case_no: 56,
      details: one,
    }),
    seed({
      at: vn('2026-10-17', '11:30'),
      actor: TRAM,
      action: 'USER_SUSPEND',
      target: user('tailieu.giare99'),
      duration: 'permanent',
      reason: 'spam',
      note: 'Nhắn riêng hàng loạt cho thành viên mới để bán đề thi.',
    }),
    seed({
      at: vn('2026-10-17', '10:20'),
      actor: TRAM,
      action: 'USER_SUSPEND',
      target: user('phong.vu'),
      case_no: 54,
      duration: '1d',
      reason: 'harassment',
      details: { until: vn('2026-10-18', '10:20'), reports_closed: 1 },
    }),
    seed({
      at: vn('2026-10-17', '09:12'),
      actor: HIEU,
      action: 'REPORT_DISMISS',
      target: user('quan.ng', true),
      case_no: 53,
      details: one,
    }),
    seed({
      at: vn('2026-10-16', '22:40'),
      actor: TRAM,
      action: 'REPORT_DISMISS',
      target: server('CLB Guitar PTIT'),
      case_no: 51,
      details: one,
    }),
    seed({
      at: vn('2026-10-16', '21:30'),
      actor: HIEU,
      action: 'REPORT_DISMISS',
      target: msg('giang.vo'),
      case_no: 50,
      details: one,
    }),
    seed({
      at: vn('2026-10-16', '14:00'),
      actor: HIEU,
      action: 'USER_SUSPEND',
      target: user('kiet.ngo'),
      duration: '30d',
      reason: 'harassment',
      details: { until: vn('2026-11-15', '14:00') },
    }),
    seed({
      at: vn('2026-10-16', '11:15'),
      actor: TRAM,
      action: 'MESSAGE_DELETE',
      target: msg('vu.dang'),
      case_no: 46,
      details: one,
    }),
    seed({
      at: vn('2026-10-15', '20:40'),
      actor: HIEU,
      action: 'PROFILE_RESET',
      target: user('phuc.le'),
      case_no: 45,
      reason: 'spam',
      details: one,
    }),
    seed({
      at: vn('2026-10-15', '15:20'),
      actor: TRAM,
      action: 'REPORT_DISMISS',
      target: msg('phong.vu'),
      case_no: 43,
      details: one,
    }),
    seed({
      at: vn('2026-10-15', '11:05'),
      actor: HIEU,
      action: 'REPORT_DISMISS',
      target: user('vu.dang', true),
      case_no: 42,
      details: one,
    }),
  ];

  // Rows 17–52: cases #39 … #5, most dismissed; #37, #32, #21, #9 deleted.
  const start = Date.parse(vn('2026-10-14', '20:00'));
  const end = Date.parse(vn('2026-10-03', '09:00'));
  const deleted = new Set([37, 32, 21, 9]);
  const others = ['giang.vo', 'quan.ng', 'minh.do', 'phong.vu'];
  for (let caseNo = 39, i = 0; caseNo >= 5; caseNo--, i++) {
    const at = new Date(start - ((start - end) * i) / 34).toISOString();
    const who = others[i % others.length]!;
    rows.push(
      seed({
        at,
        actor: i % 2 ? TRAM : HIEU,
        action: deleted.has(caseNo) ? 'MESSAGE_DELETE' : 'REPORT_DISMISS',
        target: deleted.has(caseNo) || i % 3 ? msg(who) : user(who, true),
        case_no: caseNo,
        details: one,
      }),
    );
  }
  rows.push(
    seed({
      at: vn('2026-10-05', '08:40'),
      actor: CLI,
      action: 'ADMIN_PASSWORD_SET',
      target: admin('tramnguyen.ops@gmail.com'),
    }),
    seed({
      at: vn('2026-09-30', '16:10'),
      actor: TRAM,
      action: 'REPORT_DISMISS',
      target: user('quan.ng', true),
      case_no: 4,
      details: one,
    }),
    seed({
      at: vn('2026-09-27', '21:20'),
      actor: HIEU,
      action: 'REPORT_DISMISS',
      target: msg('giang.vo'),
      case_no: 3,
      details: one,
    }),
    seed({
      at: vn('2026-09-24', '10:45'),
      actor: TRAM,
      action: 'REPORT_DISMISS',
      target: user('minh.do', true),
      case_no: 2,
      details: one,
    }),
    seed({
      at: vn('2026-09-22', '19:30'),
      actor: HIEU,
      action: 'REPORT_DISMISS',
      target: msg('quan.ng'),
      case_no: 1,
      details: one,
    }),
    seed({
      at: vn('2026-09-21', '10:05'),
      actor: TRAM,
      action: 'USER_SUSPEND',
      target: { type: 'user', id: '599', username: null, profile: false },
      duration: '7d',
      reason: 'spam',
      details: { until: vn('2026-09-28', '10:05') },
    }),
    seed({
      at: vn('2026-08-30', '09:05'),
      actor: CLI,
      action: 'ADMIN_CREATE',
      target: admin('tramnguyen.ops@gmail.com'),
      details: { email: 'tramnguyen.ops@gmail.com', display_name: 'Trâm' },
    }),
    seed({
      at: vn('2026-08-30', '09:00'),
      actor: CLI,
      action: 'ADMIN_CREATE',
      target: admin('hieupt1003@gmail.com'),
      details: { email: 'hieupt1003@gmail.com', display_name: 'Hiếu' },
    }),
  );
  return rows;
}

const renameTram = (rows: Omit<AdminAuditItem, 'id'>[], name: string) =>
  rows.map((r) =>
    r.actor.kind === 'admin' && r.actor.id === TRAM.id
      ? { ...r, actor: { ...TRAM, name } }
      : r,
  );

// Newest first; at the same minute the row written later (the automatic one) comes first.
function numbered(rows: Omit<AdminAuditItem, 'id'>[]): AdminAuditItem[] {
  return rows
    .map((r, order) => ({ r, order }))
    .sort((a, b) => b.r.at.localeCompare(a.r.at) || b.order - a.order)
    .map(({ r }, i, all) => ({ ...r, id: String(10_000 + all.length - i) }));
}

export function auditRows(world: AuditWorld): AdminAuditItem[] {
  const a = worldA();
  if (world === 'L') {
    // Hiếu locks vu.dang for good (not 30 days): Soi kèo bóng đá goes to trang.vo.
    const lock = a.findIndex(
      (r) => r.target.type === 'user' && r.target.username === 'vu.dang',
    );
    a[lock] = {
      ...a[lock]!,
      duration: 'permanent',
      details: { ...NO_DETAILS },
    };
    a.push(
      seed({
        at: vn('2026-10-19', '21:58'),
        actor: { kind: 'system' },
        action: 'SERVER_OWNER_TRANSFER',
        target: server('Soi kèo bóng đá'),
        details: { from_owner: 'vu.dang', to_owner: 'trang.vo' },
      }),
    );
  }
  if (world === 'M')
    return numbered([
      ...renameTram(a, 'Nguyễn Ngọc Trâm'),
      seed({
        at: vn('2026-10-18', '08:00'),
        actor: CLI,
        action: 'ADMIN_RENAME',
        target: admin('tramnguyen.ops@gmail.com'),
        details: { old_name: 'Trâm', new_name: 'Nguyễn Ngọc Trâm' },
      }),
    ]);
  if (world === 'H')
    return numbered(
      renameTram(a, 'Nguyễn Thị Ngọc Trâm — Quản trị viên phụ trách báo cáo'),
    );
  return numbered(a);
}

export function auditAdmins(world: AuditWorld): AdminAccountList {
  const tram =
    world === 'M'
      ? 'Nguyễn Ngọc Trâm'
      : world === 'H'
        ? 'Nguyễn Thị Ngọc Trâm — Quản trị viên phụ trách báo cáo'
        : 'Trâm';
  const admins = [
    { id: '1', name: 'Hiếu', disabled: false },
    { id: '2', name: tram, disabled: false },
  ];
  if (world === 'K')
    admins.push(
      { id: '3', name: 'Trang', disabled: false },
      { id: '4', name: 'Trí', disabled: false },
      { id: '5', name: 'Triết', disabled: true },
    );
  return { admins };
}

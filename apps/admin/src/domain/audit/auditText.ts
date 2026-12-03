import type {
  AdminAccountList,
  AdminAuditAction,
  AdminAuditActor,
  AdminAuditItem,
  AdminAuditRange,
} from '@nezfocus/shared';
import { formatCount } from '../../shared/format/number';
import {
  formatDateTimeCell,
  formatDateTimeText,
} from '../../shared/format/date';
import { dayField, isDay } from '../../shared/ui/inputs/dateRange';
import { DURATION_LABEL } from '../reports/caseText';
import { DELETED_ACCOUNT } from '../reports/reportText';

// S-ADM-LOG-01 (REQ-ADMIN-06): the words of the log, per spec W3 › "Chỉ ghi luật".

export const ACTION_LABEL: Record<AdminAuditAction, string> = {
  REPORT_DISMISS: 'Bỏ qua báo cáo',
  MESSAGE_DELETE: 'Xóa tin',
  USER_SUSPEND: 'Khóa tài khoản',
  USER_UNSUSPEND: 'Mở khóa tài khoản',
  PROFILE_RESET: 'Đặt lại hồ sơ',
  SERVER_REMOVE: 'Gỡ server',
  SERVER_OWNER_TRANSFER: 'Chuyển quyền Owner',
  ADMIN_CREATE: 'Tạo admin',
  ADMIN_PASSWORD_SET: 'Đặt mật khẩu mới',
  ADMIN_RENAME: 'Đổi tên admin',
  ADMIN_DISABLE: 'Vô hiệu hóa admin',
  ADMIN_ENABLE: 'Bật lại admin',
};

// The "Hành động" menu (frame vJRp9): two groups, in this order.
export const ACTION_GROUPS: { group: string; actions: AdminAuditAction[] }[] = [
  {
    group: 'Xử lý vi phạm',
    actions: [
      'REPORT_DISMISS',
      'MESSAGE_DELETE',
      'USER_SUSPEND',
      'USER_UNSUSPEND',
      'PROFILE_RESET',
      'SERVER_REMOVE',
      'SERVER_OWNER_TRANSFER',
    ],
  },
  {
    group: 'Tài khoản admin',
    actions: [
      'ADMIN_CREATE',
      'ADMIN_PASSWORD_SET',
      'ADMIN_RENAME',
      'ADMIN_DISABLE',
      'ADMIN_ENABLE',
    ],
  },
];
const ACTIONS = new Set<string>(Object.keys(ACTION_LABEL));

export const CLI_ACTOR = 'Người vận hành (CLI)';
export const SYSTEM_ACTOR = 'Tự động';
export const DISABLED_SUFFIX = '(đã vô hiệu hóa)';

export const actorText = (a: AdminAuditActor) =>
  a.kind === 'admin' ? a.name : a.kind === 'cli' ? CLI_ACTOR : SYSTEM_ACTOR;

// "Khóa tài khoản 7 ngày, xóa tin" — one decision, one row (REQ-ADMIN-06 AC4).
export function actionText(item: AdminAuditItem): string {
  if (item.action !== 'USER_SUSPEND') return ACTION_LABEL[item.action];
  const duration = item.duration
    ? ` ${DURATION_LABEL[item.duration].toLocaleLowerCase('vi')}`
    : '';
  return `Khóa tài khoản${duration}${item.message_deleted ? ', xóa tin' : ''}`;
}

export type TargetIcon = 'user' | 'user-x' | 'message' | 'server' | 'admin';
export type TargetView = {
  icon: TargetIcon;
  text: string;
  href: string | null;
};

const PURGED = 'Tài khoản đã bị xóa';

// "Đối tượng": a purged account has no name and no page (frame JVcBH); an admin's email is
// never a link.
export function targetView(item: AdminAuditItem): TargetView {
  const t = item.target;
  switch (t.type) {
    case 'user':
      return t.username === null
        ? { icon: 'user-x', text: PURGED, href: null }
        : {
            icon: 'user',
            text: t.profile ? `Hồ sơ của ${t.username}` : t.username,
            href: `/users/${t.id}`,
          };
    case 'message':
      return {
        icon: 'message',
        text: `Tin của ${t.author ?? DELETED_ACCOUNT}`,
        href: t.author !== null && t.author_id ? `/users/${t.author_id}` : null,
      };
    case 'server':
      return {
        icon: 'server',
        text: t.name,
        href: t.link ? `/servers/${t.id}` : null,
      };
    case 'admin':
      return { icon: 'admin', text: t.email, href: null };
  }
}

const closedText = (n: number | null) =>
  n === null ? '' : `đóng ${formatCount(n)} báo cáo.`;
const capital = (s: string) => s.charAt(0).toLocaleUpperCase('vi') + s.slice(1);
const nameOf = (u: string | null) => u ?? DELETED_ACCOUNT;

// The "Chi tiết" line of the open row; null = "–".
export function detailText(item: AdminAuditItem): string | null {
  const d = item.details;
  const closed = closedText(d.reports_closed);
  switch (item.action) {
    case 'USER_SUSPEND': {
      const lock = d.until
        ? `Khóa tới ${formatDateTimeText(d.until)}.`
        : 'Khóa vĩnh viễn.';
      const more = item.message_deleted
        ? ` Đã xóa tin bị báo cáo${closed ? `, ${closed}` : '.'}`
        : closed
          ? ` ${capital(closed)}`
          : '';
      return lock + more;
    }
    case 'USER_UNSUSPEND':
      return d.previous_until
        ? `Mở trước hạn ${formatDateTimeCell(d.previous_until)}.`
        : null;
    case 'MESSAGE_DELETE':
    case 'REPORT_DISMISS':
    case 'PROFILE_RESET':
      return closed ? capital(closed) : null;
    case 'SERVER_REMOVE': {
      const lost =
        d.members_lost !== null
          ? `${formatCount(d.members_lost)} thành viên mất server.`
          : '';
      return [lost, capital(closed)].filter(Boolean).join(' ') || null;
    }
    case 'SERVER_OWNER_TRANSFER':
      return `Từ ${nameOf(d.from_owner)} sang ${nameOf(d.to_owner)} khi khóa vĩnh viễn ${nameOf(d.from_owner)}.`;
    case 'ADMIN_CREATE':
      return `Email ${d.email ?? ''}, tên “${d.display_name ?? ''}”.`;
    case 'ADMIN_PASSWORD_SET':
    case 'ADMIN_DISABLE':
      return 'Thu hồi mọi phiên của tài khoản này.';
    case 'ADMIN_RENAME':
      return `Từ “${d.old_name ?? ''}” sang “${d.new_name ?? ''}”.`;
    case 'ADMIN_ENABLE':
      return null;
  }
}

// ——— Filters (URL ↔ API) ———

export type AuditRangeChoice = 'all' | AdminAuditRange | 'custom';

export type AuditView = {
  actor: string; // 'all' | 'cli' | 'system' | 'admin:{id}'
  action: AdminAuditAction[];
  range: 'all' | AdminAuditRange;
  from: string; // YYYY-MM-DD or '' (both or neither)
  to: string;
};

export const AUDIT_DEFAULTS = {
  filters: { actor: 'all', action: [], range: 'all', from: '', to: '' },
};

// REQ-ADMIN-06: a bad value in a link is dropped for the default, never an error.
export function auditViewOf(
  filters: Record<string, string | string[]>,
): AuditView {
  const actor = String(filters.actor ?? 'all');
  const range = String(filters.range ?? 'all');
  const from = String(filters.from ?? '');
  const to = String(filters.to ?? '');
  const rangeOk = range === 'today' || range === '7d' || range === '30d';
  const daysOk = !rangeOk && isDay(from) && isDay(to) && from <= to;
  return {
    actor: /^(all|cli|system|admin:\d{1,20})$/.test(actor) ? actor : 'all',
    action: ([] as string[])
      .concat(filters.action ?? [])
      .filter((a): a is AdminAuditAction => ACTIONS.has(a)),
    range: rangeOk ? range : 'all',
    from: daysOk ? from : '',
    to: daysOk ? to : '',
  };
}

export const entryOf = (raw: string | null) =>
  raw && /^\d{1,20}$/.test(raw) ? raw : undefined;

export type AuditListParams = {
  actor?: string;
  action?: string;
  range?: AdminAuditRange;
  from?: string;
  to?: string;
  entry?: string;
  page: number;
  page_size: number;
};

export function auditParams(
  v: AuditView,
  page: number,
  pageSize: number,
  entry?: string,
): AuditListParams {
  return {
    ...(v.actor !== 'all' && { actor: v.actor }),
    ...(v.action.length > 0 && { action: v.action.join(',') }),
    ...(v.range !== 'all' && { range: v.range }),
    ...(v.from && { from: v.from, to: v.to }),
    ...(entry && { entry }),
    page,
    page_size: pageSize,
  };
}

export const RANGE_LABEL: Record<'all' | AdminAuditRange, string> = {
  all: 'Mọi lúc',
  today: 'Hôm nay',
  '7d': '7 ngày qua',
  '30d': '30 ngày qua',
};

const dayMonth = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

// "Thời gian: 01/09 – 30/09/2026" (frame JVcBH); the year once when both ends share it.
export function rangeText(v: AuditView): string {
  if (!v.from) return RANGE_LABEL[v.range];
  if (v.from === v.to) return dayField(v.from);
  return v.from.slice(0, 4) === v.to.slice(0, 4)
    ? `${dayMonth(v.from)} – ${dayField(v.to)}`
    : `${dayField(v.from)} – ${dayField(v.to)}`;
}

// "Người làm" (frames E5GdO, L3TF3R): Tất cả, the admins by name (Vietnamese order) with the
// disabled ones marked, then the CLI and the system.
export function actorOptions(admins: AdminAccountList['admins']) {
  const byName = new Intl.Collator('vi');
  return [
    { value: 'all', label: 'Tất cả' },
    ...[...admins]
      .sort((a, b) => byName.compare(a.name, b.name))
      .map((a) => ({
        value: `admin:${a.id}`,
        label: a.name,
        group: 'Admin',
        ...(a.disabled && { suffix: DISABLED_SUFFIX }),
      })),
    { value: 'cli', label: CLI_ACTOR },
    { value: 'system', label: SYSTEM_ACTOR },
  ];
}

export const actionOptions = () =>
  ACTION_GROUPS.flatMap(({ group, actions }) =>
    actions.map((a) => ({ value: a, label: ACTION_LABEL[a], group })),
  );

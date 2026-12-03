import type {
  AdminHistoryItem,
  AdminLiveUser,
  AdminUserResetProfileRequest,
  AdminUserRow,
  AdminUserSeen,
  AdminUserSuspendRequest,
  AdminUserUnsuspendRequest,
  ReportReason,
  SuspensionDuration,
} from '@nezfocus/shared';
import { formatDate, formatTime } from '../../shared/format/date';
import type {
  DecisionAction,
  DecisionState,
  DecisionValues,
} from '../../shared/ui/decision/decisionState';
import { DURATION_LABEL } from '../reports/caseText';

type UserState = Pick<
  AdminUserRow,
  'account_status' | 'suspension' | 'deletion_at'
>;

// C-43 `Cell · status` (W2 S-ADM-USR-01): a lock shows before a pending deletion (CR-29 A2).
export function statusCell(u: UserState): {
  kind?: 'suspended' | 'banned' | 'pendingDeletion';
  text: string;
} {
  if (u.suspension)
    return u.suspension.until
      ? {
          kind: 'suspended',
          text: `Bị khóa tới ${formatDate(u.suspension.until)}`,
        }
      : { kind: 'banned', text: 'Bị khóa vĩnh viễn' };
  if (u.account_status === 'pending_deletion' && u.deletion_at)
    return {
      kind: 'pendingDeletion',
      text: `Chờ xóa tới ${formatDate(u.deletion_at)}`,
    };
  return { text: 'Hoạt động' };
}

// The "Trạng thái" cell of the strip (S-ADM-USR-02): the date, then "lúc 21:46" under it.
export function statusStrip(u: UserState): { value: string; sub?: string } {
  if (u.suspension?.until)
    return {
      value: `Bị khóa tới ${formatDate(u.suspension.until)}`,
      sub: `lúc ${formatTime(u.suspension.until)}`,
    };
  if (u.suspension) return { value: 'Bị khóa vĩnh viễn' };
  if (u.account_status === 'pending_deletion' && u.deletion_at)
    return {
      value: `Chờ xóa tới ${formatDate(u.deletion_at)}`,
      sub: `lúc ${formatTime(u.deletion_at)}`,
    };
  return { value: 'Hoạt động' };
}

// REQ-ADMIN-04 AC5: what the admin sees, sent with the action.
export const seenOf = (u: UserState): AdminUserSeen => ({
  account_status: u.account_status,
  suspended: !!u.suspension,
  suspended_until: u.suspension?.until ?? null,
});

const toUser = ['reason', 'message', 'note'] as const;

export type UserActionRequest =
  | { action: 'suspend'; body: AdminUserSuspendRequest }
  | { action: 'unsuspend'; body: AdminUserUnsuspendRequest }
  | { action: 'reset_profile'; body: AdminUserResetProfileRequest };

// AC5: every action carries the state the admin saw; an unlock sends only the note.
export function userRequest(
  u: AdminLiveUser,
  values: DecisionValues,
): UserActionRequest {
  const seen = seenOf(u);
  const note = values.note ?? null;
  if (values.action === 'unsuspend')
    return { action: 'unsuspend', body: { seen, note } };
  const toUser = {
    seen,
    note,
    reason: values.reason as ReportReason,
    message: values.message ?? null,
  };
  return values.action === 'suspend'
    ? {
        action: 'suspend',
        body: { ...toUser, duration: values.duration as SuspensionDuration },
      }
    : { action: 'reset_profile', body: toUser };
}

// Spec W2 "Panel — lựa chọn theo trạng thái".
export function userActions(u: AdminLiveUser): DecisionAction[] {
  const suspend: DecisionAction = {
    id: 'suspend',
    label: 'Khóa tài khoản',
    fields: ['duration', ...toUser],
  };
  const reset: DecisionAction = {
    id: 'reset_profile',
    label: 'Đặt lại hồ sơ',
    fields: [...toUser],
    // E0: the profile goes with the account.
    ...(u.account_status === 'pending_deletion' && {
      disabledReason: 'Hồ sơ bị xóa cùng tài khoản.',
    }),
  };
  return u.suspension
    ? [{ id: 'unsuspend', label: 'Mở khóa', fields: ['note'] }, suspend, reset]
    : [suspend, reset];
}

export function userConfirmLabel(
  username: string,
  state: DecisionState,
): { label: string; tone: 'primary' | 'danger'; unlock?: true } {
  switch (state.action) {
    case 'suspend':
      return {
        label:
          state.duration === 'permanent'
            ? `Khóa vĩnh viễn ${username}`
            : `Khóa ${username} ${DURATION_LABEL[(state.duration ?? '7d') as SuspensionDuration]}`,
        tone: 'danger',
      };
    case 'reset_profile':
      return { label: `Đặt lại hồ sơ của ${username}`, tone: 'danger' };
    case 'unsuspend':
      return { label: `Mở khóa ${username}`, tone: 'primary', unlock: true };
    default:
      return { label: 'Chọn một hành động', tone: 'primary' };
  }
}

// W2 Q10 (a): acting from here leaves the open cases open; say which.
export function openCasesNote(
  u: AdminLiveUser,
  action: string | null,
): string | null {
  const n = u.open_reports.length;
  if (!n || (action !== 'suspend' && action !== 'reset_profile')) return null;
  const what = action === 'suspend' ? 'Khóa' : 'Đặt lại hồ sơ';
  const codes = u.open_reports.map((r) => `#${r.case_no}`).join(', ');
  return `${what} từ đây không đóng ${n} việc đang chờ về ${u.username} (${codes}).`;
}

export function unlockNote(u: AdminLiveUser): string[] {
  const lines = [`${u.username} đăng nhập được ngay sau khi mở khóa.`];
  if (u.owner_passed_on)
    lines.push('Quyền Owner đã chuyển khi khóa vĩnh viễn không được trả lại.');
  return lines;
}

export const pendingNote = (u: AdminLiveUser) =>
  u.deletion_at &&
  `Tài khoản đang chờ xóa tới ${formatDate(u.deletion_at)} lúc ${formatTime(u.deletion_at)}. Khóa thì ${u.username} không đăng nhập để hủy yêu cầu được nữa; tài khoản tự xóa đúng hạn.`;

// Dialog "Khóa vĩnh viễn" (C6, #34 C15: the oldest server first).
export function ownerSentence(
  username: string,
  owned: { name: string }[],
): string | null {
  if (!owned.length) return null;
  const names = owned.map((s) => s.name);
  const of =
    names.length === 1
      ? names[0]
      : names.length <= 3
        ? `${names.length} server: ${names.join(', ')}`
        : `${names.length} server: ${names.slice(0, 3).join(', ')} và ${names.length - 3} server khác`;
  return `${username} là Owner của ${of}. Quyền Owner tự chuyển cho thành viên có vai trò cao nhất, và không trả lại khi mở khóa.`;
}

// C-56 title on the user page: the server's name with "Gỡ server" (W2 frame `locked`).
export const userHistoryTitle = (h: AdminHistoryItem, base: string) =>
  h.action === 'USER_UNSUSPEND'
    ? 'Mở khóa'
    : h.action === 'SERVER_REMOVE' && h.server_name
      ? `Gỡ server ${h.server_name}`
      : base;

// C-50 Receipt sentence: "Hiếu đã khóa vu.dang 30 ngày".
export function userReceiptSentence(
  by: string,
  username: string,
  h: AdminHistoryItem,
): string {
  switch (h.action) {
    case 'USER_SUSPEND':
      return h.duration === 'permanent' || !h.duration
        ? `${by} đã khóa vĩnh viễn ${username}`
        : `${by} đã khóa ${username} ${DURATION_LABEL[h.duration]}`;
    case 'USER_UNSUSPEND':
      return `${by} đã mở khóa ${username}`;
    case 'PROFILE_RESET':
      return `${by} đã đặt lại hồ sơ của ${username}`;
    default:
      return `${by} đã xử lý ${username}`;
  }
}

// `40910` (AC5, B2, D1): the page read again; say what changed since the admin looked.
export function changedNotice(
  seen: AdminUserSeen,
  fresh: AdminLiveUser,
  adminId: string,
): { text: string; warning: boolean } {
  const u = fresh.username;
  const last = fresh.history[0];
  const mine = last?.admin?.id === adminId;
  const who = mine ? 'Bạn' : (last?.admin?.name ?? 'Admin khác');
  const lockedNow = fresh.suspension;
  if (lockedNow && last?.action === 'USER_SUSPEND') {
    if (mine) return { text: `Bạn đã khóa ${u} ở tab khác.`, warning: true };
    const until = lockedNow.until
      ? `tới ${formatDate(lockedNow.until)} lúc ${formatTime(lockedNow.until)}`
      : 'vĩnh viễn';
    return {
      text: `${who} vừa khóa ${u} ${until}. Khóa tiếp sẽ thay thời hạn đó.`,
      warning: true,
    };
  }
  if (seen.suspended && !lockedNow) {
    // D1: nobody unlocked them; the lock ran out (a permanent one cannot).
    if (last?.action !== 'USER_UNSUSPEND' && seen.suspended_until)
      return {
        text: `Khóa đã hết hạn lúc ${formatTime(seen.suspended_until)}, không cần mở khóa.`,
        warning: false,
      };
    return {
      text: mine
        ? `Bạn đã mở khóa ${u} ở tab khác.`
        : `${who} vừa mở khóa ${u}.`,
      warning: false,
    };
  }
  if (
    seen.account_status === 'active' &&
    fresh.account_status === 'pending_deletion'
  )
    return { text: `${u} vừa yêu cầu xóa tài khoản.`, warning: true };
  return {
    text: `Trạng thái của ${u} vừa thay đổi. Xem lại trước khi xác nhận.`,
    warning: true,
  };
}

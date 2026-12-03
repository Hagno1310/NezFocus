import type {
  AdminActionBlock,
  AdminHistoryItem,
  AdminReceipt,
  AdminReportAction,
  AdminReportActionRequest,
  AdminReportDetail,
  AdminSubjectAccount,
  ReportOutcome,
  ReportReason,
  SuspensionDuration,
} from '@nezfocus/shared';
import type {
  DecisionAction,
  DecisionState,
  DecisionValues,
} from '../../shared/ui/decision/decisionState';
import { formatDateTimeCell } from '../../shared/format/date';
import { DELETED_ACCOUNT, REASON_LABEL } from './reportText';

const DAY = 24 * 60 * 60_000;

export const DURATION_LABEL: Record<SuspensionDuration, string> = {
  '1d': '1 ngày',
  '7d': '7 ngày',
  '30d': '30 ngày',
  permanent: 'Vĩnh viễn',
};

const DURATION_DAYS = { '1d': 1, '7d': 7, '30d': 30 } as const;

// The person the case is about: the message author / profile owner; a server's Owner, who gets
// the reason and the message when it is removed (REQ-ADMIN-05).
export const subjectName = (d: AdminReportDetail) =>
  (d.current.kind === 'server'
    ? d.current.owner?.username
    : (d.subject_account?.username ?? d.subject?.username)) ?? DELETED_ACCOUNT;

export const messageExists = (d: AdminReportDetail) =>
  d.current.kind === 'message' && d.current.exists;

const ACTION_LABEL: Record<AdminReportAction, string> = {
  dismiss: 'Bỏ qua',
  delete_message: 'Xóa tin',
  suspend: 'Khóa tài khoản',
  reset_profile: 'Đặt lại hồ sơ',
  remove_server: 'Gỡ server',
};

const BLOCK_TEXT: Record<AdminActionBlock, string> = {
  message_deleted: 'Tin đã bị xóa',
  pending_deletion: 'Tài khoản đang chờ xóa',
  deleted: 'Tài khoản đã bị xóa',
};

// REQ-ADMIN-03 "Hành động", by subject type (the backend lists them in order, with why greyed).
export function caseActions(d: AdminReportDetail): DecisionAction[] {
  const toSubject = ['reason', 'message', 'note'] as const;
  return d.available_actions.map(({ action, blocked }) => ({
    id: action,
    label: ACTION_LABEL[action],
    fields:
      action === 'suspend'
        ? [
            'duration',
            'reason',
            ...(messageExists(d) ? (['deleteMessage'] as const) : []),
            'message',
            'note',
          ]
        : action === 'reset_profile' || action === 'remove_server'
          ? [...toSubject]
          : ['note'],
    ...(blocked && { disabledReason: BLOCK_TEXT[blocked] }),
    // W1 `server-deleted-by-owner`: still possible, but the Owner loses the 30-day restore.
    ...(action === 'remove_server' &&
      d.current.kind === 'server' &&
      d.current.deleted_at && {
        note: 'Server đang chờ xóa; gỡ thì Owner không khôi phục được nữa.',
      }),
  }));
}

// C-50: the button says the whole consequence.
export function confirmLabel(
  d: AdminReportDetail,
  state: DecisionState,
): { label: string; tone: 'primary' | 'danger' } {
  const u = subjectName(d);
  const andDelete =
    state.deleteMessage && messageExists(d) ? ' và xóa tin' : '';
  switch (state.action as AdminReportAction | null) {
    case 'dismiss':
      return { label: `Bỏ qua ${d.report_count} báo cáo`, tone: 'primary' };
    case 'delete_message':
      return { label: `Xóa tin của ${u}`, tone: 'danger' };
    case 'suspend': {
      const duration = (state.duration ?? '7d') as SuspensionDuration;
      return {
        label:
          duration === 'permanent'
            ? `Khóa vĩnh viễn ${u}${andDelete}`
            : `Khóa ${u} ${DURATION_LABEL[duration]}${andDelete}`,
        tone: 'danger',
      };
    }
    case 'reset_profile':
      return { label: `Đặt lại hồ sơ của ${u}`, tone: 'danger' };
    case 'remove_server':
      return {
        label: `Gỡ server ${d.current.kind === 'server' ? d.current.server.name : ''}`,
        tone: 'danger',
      };
    default:
      return { label: 'Chọn một hành động', tone: 'primary' };
  }
}

// CR-29 A9: what the admin saw, so a new report or a message gone meanwhile stops the action.
export function actionRequest(
  d: AdminReportDetail,
  values: DecisionValues,
  confirmName?: string,
): AdminReportActionRequest {
  const seen = {
    report_count: d.report_count,
    message_exists: d.current.kind === 'message' ? d.current.exists : null,
  };
  const note = values.note ?? null;
  const toSubject = {
    seen,
    note,
    reason: values.reason as ReportReason,
    message: values.message ?? null,
  };
  switch (values.action as AdminReportAction) {
    case 'dismiss':
    case 'delete_message':
      return { action: values.action as 'dismiss', seen, note };
    case 'suspend':
      return {
        action: 'suspend',
        ...toSubject,
        duration: values.duration as SuspensionDuration,
        delete_message: !!values.deleteMessage,
      };
    case 'reset_profile':
      return { action: 'reset_profile', ...toSubject };
    case 'remove_server':
      return {
        action: 'remove_server',
        ...toSubject,
        confirm_name: confirmName ?? '',
      };
  }
}

// C-50 `already-suspended` (REQ-ADMIN-03 AC9): a new lock replaces the one in place, counted from
// the moment of confirming; the expected end follows the clock (#34 C11).
export function durationNote(
  account: AdminSubjectAccount | null,
  duration: string | null,
  now: number,
): { tone: 'info' | 'warning'; text: string } | null {
  const lock = account?.suspension;
  if (!account || !lock) return null;
  const u = account.username ?? DELETED_ACCOUNT;
  if (lock.until)
    return new Date(lock.until).getTime() > now
      ? {
          tone: 'info',
          text: `${u} đang bị khóa tới ${formatDateTimeCell(lock.until)}. Khóa mới thay thời hạn này.`,
        }
      : null;
  if (!duration || duration === 'permanent')
    return { tone: 'warning', text: `${u} đang bị khóa vĩnh viễn.` };
  const days = DURATION_DAYS[duration as keyof typeof DURATION_DAYS];
  return {
    tone: 'warning',
    text: `${u} đang bị khóa vĩnh viễn. Khóa ${DURATION_LABEL[duration as SuspensionDuration]} sẽ thay thế và mở khóa vào ${formatDateTimeCell(new Date(now + days * DAY))}.`,
  };
}

// "a, b và c"
export const listText = (names: string[]) =>
  names.length <= 1
    ? (names[0] ?? '')
    : `${names.slice(0, -1).join(', ')} và ${names.at(-1)}`;

const TIMEOUT_LABEL: Record<string, string> = {
  '60s': '60 giây',
  '5m': '5 phút',
  '10m': '10 phút',
  '1h': '1 giờ',
  '1d': '1 ngày',
  '1w': '1 tuần',
};

function did(a: ReportOutcome, via: AdminReceipt['via'], d: AdminReportDetail) {
  const u = subjectName(d);
  switch (a.type) {
    case 'dismiss':
      return 'bỏ qua';
    case 'delete_message':
      return via === 'channel' ? 'xóa tin trong kênh' : 'xóa tin';
    case 'timeout':
      return `tạm khóa ${u} ${TIMEOUT_LABEL[a.level] ?? ''}`.trim();
    case 'kick':
      return `mời ${u} ra khỏi server`;
    case 'ban':
      return `cấm ${u}`;
    case 'suspend':
      return a.duration === 'permanent'
        ? `khóa vĩnh viễn ${u}`
        : `khóa ${u} ${DURATION_LABEL[a.duration]}`;
    case 'reset_profile':
      return `đặt lại hồ sơ của ${u}`;
    case 'remove_server':
      return `gỡ server ${d.place.kind === 'server' ? d.place.server_name : ''}`.trim();
    case 'server_removed':
      return 'gỡ server';
  }
}

// C-50 Receipt sentence: "Hiếu đã khóa khanh.le 7 ngày và xóa tin" (the deletion said last);
// "Người quản lý server binh.tran đã bỏ qua"; a server removed from its page: "Server đã bị gỡ".
export function receiptSentence(d: AdminReportDetail, r: AdminReceipt): string {
  if (r.actions.some((a) => a.type === 'server_removed'))
    return 'Server đã bị gỡ';
  const who =
    r.by.kind === 'admin'
      ? r.by.name
      : `Người quản lý server ${r.by.username ?? DELETED_ACCOUNT}`;
  const ordered = [
    ...r.actions.filter((a) => a.type !== 'delete_message'),
    ...r.actions.filter((a) => a.type === 'delete_message'),
  ];
  return `${who} đã ${ordered.map((a) => did(a, r.via, d)).join(' và ')}`;
}

export type ReceiptFacts = {
  at: string;
  reason?: string;
  message?: string;
  note?: string;
};

// The same rows as C-56 HistoryItem; a moderator's decision has only "Lúc" (spec W1 `conflict`).
export function receiptFacts(r: AdminReceipt): ReceiptFacts {
  const at = formatDateTimeCell(r.at);
  if (r.by.kind !== 'admin') return { at };
  return {
    at,
    reason: r.reason ? REASON_LABEL[r.reason] : undefined,
    message: r.message ? `“${r.message}”` : undefined,
    note: r.note ?? undefined,
  };
}

// The next case of the queue frozen when the row was opened (C-46), or none at its end.
export function nextCase(queue: number[] | undefined, caseNo: number) {
  if (!queue) return undefined;
  const at = queue.indexOf(caseNo);
  return at === -1 ? undefined : (queue[at + 1] ?? null);
}

// "#23" in a note opens that case (C-50 Receipt, C-56).
export const noteParts = (note: string) =>
  note
    .split(/(#\d+)/)
    .filter(Boolean)
    .map((part) =>
      /^#\d+$/.test(part)
        ? { caseNo: Number(part.slice(1)), text: part }
        : { text: part },
    );

// C-56 HistoryItem title: "Khóa tài khoản 7 ngày, xóa tin" · "Đặt lại hồ sơ".
export function historyTitle(h: AdminHistoryItem): string {
  switch (h.action) {
    case 'USER_SUSPEND': {
      const lock =
        h.duration === 'permanent' || !h.duration
          ? 'Khóa tài khoản vĩnh viễn'
          : `Khóa tài khoản ${DURATION_LABEL[h.duration]}`;
      return h.message_deleted ? `${lock}, xóa tin` : lock;
    }
    case 'MESSAGE_DELETE':
      return 'Xóa tin';
    case 'PROFILE_RESET':
      return 'Đặt lại hồ sơ';
    case 'SERVER_REMOVE':
      return 'Gỡ server';
    default:
      return 'Xử lý khác';
  }
}

// "Đã đổi sau khi báo cáo: giới thiệu" — what differs between the snapshot and now.
export function changedParts(d: AdminReportDetail): string[] {
  const e = d.evidence;
  const c = d.current;
  if (e.kind === 'user' && c.kind === 'user') {
    const parts: string[] = [];
    if (
      e.user.display_name !== c.user.display_name ||
      e.user.username !== c.user.username
    )
      parts.push('tên');
    if (e.user.avatar?.['256'] !== c.user.avatar?.['256']) parts.push('ảnh');
    if ((e.user.bio ?? '') !== (c.user.bio ?? '')) parts.push('giới thiệu');
    return parts;
  }
  if (e.kind === 'server' && c.kind === 'server') {
    const parts: string[] = [];
    if (e.server.name !== c.server.name) parts.push('tên');
    if (e.server.icon_url !== c.server.icon_url) parts.push('ảnh');
    return parts;
  }
  return [];
}

// The snapshot can be set beside the subject as it is now (REQ-ADMIN-03 "Lúc báo cáo / Hiện tại").
export const hasCurrentView = (d: AdminReportDetail) =>
  d.current.kind === 'message'
    ? d.current.exists && d.current.edited_at !== null
    : d.current.changed;

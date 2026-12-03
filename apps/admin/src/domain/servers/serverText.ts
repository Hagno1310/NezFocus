import type {
  AdminServerDetail,
  AdminServerRemoveRequest,
  AdminServerState,
  AdminUserSuspension,
  ReportReason,
} from '@nezfocus/shared';
import { formatCount } from '../../shared/format/number';
import { formatDate, formatTime } from '../../shared/format/date';
import type {
  DecisionAction,
  DecisionState,
  DecisionValues,
} from '../../shared/ui/decision/decisionState';

// "Trạng thái" of the S-ADM-SRV-02 strip: the date, then "lúc 22:03" under it.
export function serverStatus(state: AdminServerState): {
  value: string;
  sub?: string;
} {
  switch (state.kind) {
    case 'removed':
      return {
        value: `Đã gỡ ngày ${formatDate(state.at)}`,
        sub: `lúc ${formatTime(state.at)}`,
      };
    case 'owner_deleted':
      return {
        value: `Chờ xóa tới ${formatDate(state.restore_until)}`,
        sub: `lúc ${formatTime(state.restore_until)}`,
      };
    default:
      return { value: 'Hoạt động' };
  }
}

// The Owner's lock under their name, the words of the user page (W2 vòng 2).
export const ownerLock = (s: AdminUserSuspension | null) =>
  s
    ? s.until
      ? `Bị khóa tới ${formatDate(s.until)}`
      : 'Bị khóa vĩnh viễn'
    : undefined;

// The panel offers one action, and none once removed (spec W2 `removed-earlier`).
export function serverActions(d: AdminServerDetail): DecisionAction[] {
  if (d.state.kind === 'removed') return [];
  return [
    {
      id: 'remove_server',
      label: 'Gỡ server',
      fields: ['reason', 'message', 'note'],
      // CR-29 A15: still possible, but the Owner loses the 30-day restore.
      ...(d.state.kind === 'owner_deleted' && {
        note: 'Server đang chờ xóa; gỡ thì Owner không khôi phục được nữa.',
      }),
    },
  ];
}

export const removeConfirmLabel = (
  d: AdminServerDetail,
  state: DecisionState,
): { label: string; tone: 'primary' | 'danger' } =>
  state.action === 'remove_server'
    ? { label: `Gỡ server ${d.name}`, tone: 'danger' }
    : { label: 'Chọn một hành động', tone: 'primary' };

export const casesToClose = (d: AdminServerDetail) =>
  d.open_total > 0
    ? `${d.open_total} việc đang chờ sẽ đóng với kết quả “Server đã bị gỡ”.`
    : null;

// Dialog "Gỡ server" (C-53): the members line, or the pending-deletion one (CR-29 A15).
export function removeDialogLines(d: AdminServerDetail): string[] {
  const owner = d.owner.username;
  return [
    d.state.kind === 'owner_deleted'
      ? 'Server đang chờ xóa. Gỡ thì Owner không khôi phục được nữa.'
      : `${formatCount(d.member_count)} thành viên mất server này ngay. Phòng học và cuộc gọi đang diễn ra trong server kết thúc. Không khôi phục được.`,
    ...(owner ? [`${owner} (Owner) nhận thông báo và email kèm lý do.`] : []),
    ...(d.open_total > 0 ? [`${d.open_total} việc đang chờ sẽ đóng.`] : []),
  ];
}

export const removeRequest = (
  values: DecisionValues,
  confirmName: string,
): AdminServerRemoveRequest => ({
  reason: values.reason as ReportReason,
  message: values.message ?? null,
  note: values.note ?? null,
  confirm_name: confirmName,
});

// C-50 Receipt sentence: "Hiếu đã gỡ server Soi kèo bóng đá".
export const removeReceiptSentence = (by: string, name: string) =>
  `${by} đã gỡ server ${name}`;

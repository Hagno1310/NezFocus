import {
  ErrorCode,
  type ReportTargetDetail,
  type ReportTargetSummary,
} from '@nezfocus/shared';
import { asApiError } from '../auth/authFlow';
import { localTime } from '../study/stats';

export type ReportStatus = 'open' | 'handled';

// Spec 08 S-SET-05: "19:40" today, "16/10 15:40" on another day.
export function reportTime(iso: string, now: number, timeZone: string) {
  const at = localTime(iso, timeZone);
  const today = localTime(new Date(now).toISOString(), timeZone).date;
  if (at.date === today) return at.time;
  const [, m, d] = at.date.split('-');
  return `${d}/${m} ${at.time}`;
}

// "Hồ sơ của Nam" / "Tin nhắn của Khánh · #hoi-dap" (list) / "Tin nhắn của Khánh" (detail).
export function reportTitle(
  x: Pick<ReportTargetSummary, 'target_type' | 'channel'>,
  withChannel: boolean,
): {
  key: 'profileOf' | 'messageIn' | 'messageOf';
  channel: string | null;
} {
  if (x.target_type === 'user') return { key: 'profileOf', channel: null };
  const channel = withChannel ? (x.channel?.name ?? null) : null;
  return channel
    ? { key: 'messageIn', channel }
    : { key: 'messageOf', channel: null };
}

export const timedOutUntil = (d: ReportTargetDetail, now: number) => {
  const until = d.subject_member?.timeout_until;
  return until && Date.parse(until) > now ? until : null;
};

export type PersonAction = 'timeout' | 'changeTimeout' | 'kick' | 'ban';

// REQ-ROLE-05: what the API allows; CR-28 #46: timed out → "Đổi thời hạn", no "Gỡ tạm khóa".
export function detailActions(d: ReportTargetDetail, now: number) {
  const can = (a: ReportTargetDetail['available_actions'][number]) =>
    d.available_actions.includes(a);
  const person: PersonAction[] = [];
  if (can('timeout'))
    person.push(timedOutUntil(d, now) ? 'changeTimeout' : 'timeout');
  if (can('kick')) person.push('kick');
  if (can('ban')) person.push('ban');
  return {
    person,
    dismiss: can('dismiss'),
    deleteMessage: can('delete_message'),
    outranked: d.status === 'open' && d.outranked,
  };
}

// `*-from-report`: the Checkbox only while there is a message to delete (CR-18 #5).
export const offersDeleteBox = (d: ReportTargetDetail) =>
  d.target_type === 'message' && d.message_exists === true;

// `act-ban` (C-23 `checked-locked`, CR-28 #46): "1 / 7 ngày qua" already take the message.
export const deleteBox = (days: 0 | 1 | 7, kept: boolean) =>
  days > 0 ? { checked: true, locked: true } : { checked: kept, locked: false };

// 08 › Edge case P2: another moderator was first (40901) → read the detail again.
export const isAlreadyHandled = (err: unknown) =>
  asApiError(err)?.code === ErrorCode.Conflict;

import {
  ErrorCode,
  type ReportOutcome,
  type ReportPerson,
  type ReportResult,
  type ReportTargetDetail,
  type ReportTargetSummary,
} from '@nezfocus/shared';
import { badgeText } from '../../shared/ui/logic';
import { asApiError } from '../auth/authFlow';
import { untilText } from '../servers/members';
import { localTime } from '../study/stats';

export type ReportStatus = 'open' | 'handled';

// i18next's `t`, untyped here so the domain stays free of React and the resource types.
export type Translate = (
  key: string,
  params?: Record<string, unknown>,
) => string;

// Spec 08 S-SET-05: "19:40" today, "16/10 15:40" on another day.
export function reportTime(iso: string, now: number, timeZone: string) {
  const at = localTime(iso, timeZone);
  const today = localTime(new Date(now).toISOString(), timeZone).date;
  if (at.date === today) return at.time;
  const [, m, d] = at.date.split('-');
  return `${d}/${m} ${at.time}`;
}

// "1 báo cáo · 19:40" / "2 báo cáo · từ 20:07" (several: the time of the first report).
export const countText = (
  t: Translate,
  target: Pick<ReportTargetSummary, 'report_count' | 'first_reported_at'>,
  now: number,
  timeZone: string,
) =>
  t(
    target.report_count > 1
      ? 'serverReports.countSince'
      : 'serverReports.count',
    {
      count: target.report_count,
      time: reportTime(target.first_reported_at, now, timeZone),
    },
  );

// A deleted account keeps its id only (ReportPerson): "Tài khoản đã bị xóa".
export const personName = (t: Translate, p: ReportPerson | null) =>
  p?.display_name ?? p?.username ?? t('dm.deleted');

const actionText = (
  t: Translate,
  a: ReportOutcome,
  via: ReportResult['handled_via'],
  name: string | undefined,
) => {
  const named = name === undefined ? '' : 'Named';
  switch (a.type) {
    case 'dismiss':
      return t('serverReports.result.dismiss');
    case 'delete_message':
      // CR-18 #6: deleted from the channel's message menu (or a ban's recent messages).
      return t(
        via === 'channel'
          ? 'serverReports.result.deleteInChannel'
          : 'serverReports.result.deleteMessage',
      );
    case 'timeout':
      return t(`serverReports.result.timeout${named}`, {
        name,
        level: t(`servers.moderation.levels.${a.level}`),
      });
    case 'kick':
      return t(`serverReports.result.kick${named}`, { name });
    case 'ban':
      return t(`serverReports.result.ban${named}`, { name });
  }
};

// "Bình đã xóa tin và tạm khóa 1 ngày · 16/10 16:30": every action of the decision (CR-10
// mục 12). `name` = the detail's sentence, which names the person ("tạm khóa Nam 1 giờ").
export function resultText(
  t: Translate,
  result: ReportResult,
  opts: { name?: string; now: number; timeZone: string },
) {
  const who =
    result.handled_by.kind === 'admin'
      ? t('serverReports.result.admin') // v1.10: never the admin's name
      : personName(t, result.handled_by.user);
  return t('serverReports.result.line', {
    who,
    actions: result.actions
      .map((a) => actionText(t, a, result.handled_via, opts.name))
      .join(t('serverReports.result.and')),
    time: reportTime(result.handled_at, opts.now, opts.timeZone),
  });
}

const timedOut = (d: ReportTargetDetail, now: number) => {
  const until = d.subject_member?.timeout_until;
  return until && Date.parse(until) > now ? until : null;
};

// `member-status` (CR-18 #5–6): kick / ban / timeout made elsewhere do not close the report.
export function memberLine(
  t: Translate,
  d: ReportTargetDetail,
  now: number,
  timeZone: string,
) {
  if (!d.subject_member) return null;
  const name = personName(t, d.subject);
  if (!d.subject_member.in_server)
    return t('serverReports.memberGone', { name });
  const until = timedOut(d, now);
  return until
    ? t('serverReports.memberTimedOut', {
        name,
        until: untilText(until, now, timeZone),
      })
    : null;
}

export type PersonAction = 'timeout' | 'changeTimeout' | 'kick' | 'ban';

// The buttons and the `act-sheet` rows: what the API says the viewer may do now (permission
// and hierarchy, REQ-ROLE-05). A person already timed out: "Đổi thời hạn tạm khóa ›" (bảng hỏi
// #25), never "Gỡ tạm khóa" here.
export function detailActions(d: ReportTargetDetail, now: number) {
  const can = (a: ReportTargetDetail['available_actions'][number]) =>
    d.available_actions.includes(a);
  const person: PersonAction[] = [];
  if (can('timeout'))
    person.push(timedOut(d, now) ? 'changeTimeout' : 'timeout');
  if (can('kick')) person.push('kick');
  if (can('ban')) person.push('ban');
  return {
    person,
    dismiss: can('dismiss'),
    deleteMessage: can('delete_message'),
    outranked: d.status === 'open' && d.outranked,
  };
}

export const outrankedText = (t: Translate, name: string) =>
  t('serverReports.outranked', { name });

// `handled-by-other` (after 40901, or a pending row already handled when opened) vs the
// result line of a target opened from "Đã xử lý" (`deleted-in-channel`, `user-report-done`).
export function handledText(
  t: Translate,
  d: ReportTargetDetail,
  opts: { byOther: boolean; now: number; timeZone: string },
) {
  if (d.status !== 'handled' || !d.result) return null;
  const result = resultText(t, d.result, {
    name: personName(t, d.subject),
    now: opts.now,
    timeZone: opts.timeZone,
  });
  return opts.byOther ? t('serverReports.handledByOther', { result }) : result;
}

// `*-from-report`: the Checkbox only while there is a message to delete (CR-18 #5).
export const offersDeleteBox = (d: ReportTargetDetail) =>
  d.target_type === 'message' && d.message_exists === true;

// `act-ban`: "1 ngày qua" / "7 ngày qua" already take the reported message, so the box stays
// ticked and `locked` (C-23 `checked-locked`, bảng hỏi #25); back to "Không xóa" restores the
// moderator's own choice.
export const deleteBox = (days: 0 | 1 | 7, kept: boolean) =>
  days > 0 ? { checked: true, locked: true } : { checked: kept, locked: false };

// Toast after a person action (only those have one, bảng hỏi #25). From the result, so a
// message already gone drops "xóa tin" (CR-28 #45b).
export function personToast(
  t: Translate,
  action: 'timeout' | 'kick' | 'ban',
  result: ReportResult,
  name: string,
) {
  const deleted = result.actions.some((a) => a.type === 'delete_message');
  if (action === 'timeout') {
    const done = result.actions.find((a) => a.type === 'timeout');
    const level = done?.type === 'timeout' ? done.level : null;
    return t(
      deleted
        ? 'serverReports.toast.deleteTimeout'
        : 'serverReports.toast.timeout',
      {
        name,
        level: level ? t(`servers.moderation.levels.${level}`) : '',
      },
    );
  }
  if (action === 'kick')
    return t(
      deleted ? 'serverReports.toast.deleteKick' : 'servers.moderation.kicked',
      {
        name,
      },
    );
  return t(
    deleted ? 'serverReports.toast.deleteBan' : 'servers.moderation.banned',
    {
      name,
    },
  );
}

// 08 › Edge case P2: another moderator was first (40901) → read the detail again.
export const isAlreadyHandled = (err: unknown) =>
  asApiError(err)?.code === ErrorCode.Conflict;

// "Đang chờ · 2" (number in the label, equal halves — bảng hỏi #25), "99+" like the badge.
export const pendingSegment = (t: Translate, count: number) => {
  const n = badgeText(count);
  return n
    ? t('serverReports.pendingCount', { count: n })
    : t('serverReports.pending');
};

// C-13 `count · neutral`: "Báo cáo, 2 báo cáo đang chờ".
export const pendingLabel = (t: Translate, label: string, count: number) =>
  count > 0 ? `${label}, ${t('serverReports.pendingA11y', { count })}` : label;

const handledAt = (x: ReportTargetSummary) =>
  x.result ? Date.parse(x.result.handled_at) : 0;

// Spec 08 S-SET-05 `pending`: by first report, oldest on top (a new report only adds to the
// count); "Đã xử lý": last handled on top.
export function orderTargets(
  status: ReportStatus,
  targets: readonly ReportTargetSummary[],
): ReportTargetSummary[] {
  return [...targets].sort((a, b) =>
    status === 'open'
      ? Date.parse(a.first_reported_at) - Date.parse(b.first_reported_at)
      : handledAt(b) - handledAt(a),
  );
}

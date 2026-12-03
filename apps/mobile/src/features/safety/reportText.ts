import type {
  ReportOutcome,
  ReportPerson,
  ReportReason,
  ReportResult,
  ReportTargetDetail,
  ReportTargetSummary,
} from '@nezfocus/shared';
import type { TFunction } from 'i18next';
import {
  reportTime,
  reportTitle,
  timedOutUntil,
} from '../../domain/safety/serverReports';
import { untilText } from '../../domain/servers/members';
import { badgeText } from '../../shared/ui/logic';

// A deleted account keeps its id only (ReportPerson): "Tài khoản đã bị xóa".
export const personName = (t: TFunction, p: ReportPerson | null) =>
  p?.display_name ?? p?.username ?? t('dm.deleted');

export const reasonText = (t: TFunction, r: ReportReason) =>
  t(`reportForm.reasons.${r}`);

export function targetTitle(
  t: TFunction,
  x: ReportTargetSummary,
  withChannel = true,
) {
  const { key, channel } = reportTitle(x, withChannel);
  return t(`serverReports.${key}`, {
    name: personName(t, x.subject),
    channel,
  });
}

// "1 báo cáo · 19:40" / "2 báo cáo · từ 20:07" (several: the time of the first report).
export const countText = (
  t: TFunction,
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

const actionText = (
  t: TFunction,
  a: ReportOutcome,
  via: ReportResult['handled_via'],
  name: string | undefined,
) => {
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
    case 'timeout': {
      const level = t(`servers.moderation.levels.${a.level}`);
      return name === undefined
        ? t('serverReports.result.timeout', { level })
        : t('serverReports.result.timeoutNamed', { name, level });
    }
    case 'kick':
      return name === undefined
        ? t('serverReports.result.kick')
        : t('serverReports.result.kickNamed', { name });
    case 'ban':
      return name === undefined
        ? t('serverReports.result.ban')
        : t('serverReports.result.banNamed', { name });
    case 'suspend':
      return a.duration === 'permanent'
        ? t('serverReports.result.suspendForever')
        : t('serverReports.result.suspend', {
            count: SUSPEND_DAYS[a.duration],
          });
    case 'reset_profile':
      return t('serverReports.result.resetProfile');
    case 'remove_server':
    case 'server_removed':
      return t('serverReports.result.removeServer');
  }
};

const SUSPEND_DAYS = { '1d': 1, '7d': 7, '30d': 30 } as const;

// "Bình đã xóa tin và tạm khóa 1 ngày · 16/10 16:30": every action of the decision (CR-10
// mục 12). `name`: the detail's sentence names the person ("tạm khóa Nam 1 giờ").
export function resultText(
  t: TFunction,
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

// `member-status` (CR-18 #5–6): kick / ban / timeout made elsewhere do not close the report.
export function memberLine(
  t: TFunction,
  d: ReportTargetDetail,
  now: number,
  timeZone: string,
) {
  if (!d.subject_member) return null;
  const name = personName(t, d.subject);
  if (!d.subject_member.in_server)
    return t('serverReports.memberGone', { name });
  const until = timedOutUntil(d, now);
  return until
    ? t('serverReports.memberTimedOut', {
        name,
        until: untilText(until, now, timeZone),
      })
    : null;
}

export const outrankedText = (t: TFunction, name: string) =>
  t('serverReports.outranked', { name });

// `handled-by-other` (after 40901, or a pending row already handled when opened) vs the
// result line of a target opened from "Đã xử lý" (`deleted-in-channel`, `user-report-done`).
export function handledText(
  t: TFunction,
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

export type PersonToastKeys = {
  toast:
    | 'serverReports.toast.timeout'
    | 'servers.moderation.kicked'
    | 'servers.moderation.banned';
  toastDeleted:
    | 'serverReports.toast.deleteTimeout'
    | 'serverReports.toast.deleteKick'
    | 'serverReports.toast.deleteBan';
};

// CR-28 #46: only person actions have a Toast. From the result, so a message already gone
// drops "xóa tin" (CR-28 #45b).
export function personToast(
  t: TFunction,
  { toast, toastDeleted }: PersonToastKeys,
  result: ReportResult,
  name: string,
) {
  const deleted = result.actions.some((a) => a.type === 'delete_message');
  const timeout = result.actions.find((a) => a.type === 'timeout');
  const level =
    timeout?.type === 'timeout'
      ? t(`servers.moderation.levels.${timeout.level}`)
      : '';
  return t(deleted ? toastDeleted : toast, { name, level });
}

// CR-28 #46: "Đang chờ · 2", the number in the label; "99+" like the badge.
export const pendingSegment = (t: TFunction, count: number) => {
  const n = badgeText(count);
  return n
    ? t('serverReports.pendingCount', { count: n })
    : t('serverReports.pending');
};

// C-13 `count · neutral`: "Báo cáo, 2 báo cáo đang chờ".
export const pendingLabel = (t: TFunction, label: string, count: number) =>
  count > 0 ? `${label}, ${t('serverReports.pendingA11y', { count })}` : label;

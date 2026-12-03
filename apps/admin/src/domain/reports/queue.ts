import {
  AdminReportScope,
  ReportReason,
  ReportTargetType,
  type AdminReportStatus,
} from '@nezfocus/shared';
import type { ReportFilter } from './AdminReportsRepository';

export type QueueTab = AdminReportStatus; // "Đang chờ" = open, "Đã xử lý" = handled

export const tabOf = (raw: string | null): QueueTab =>
  raw === 'handled' ? 'handled' : 'open';

export const DEFAULT_SCOPE: Record<QueueTab, AdminReportScope> = {
  open: 'needs_admin',
  handled: 'all',
};

type Filters = Record<string, string | string[]>;

// Each tab keeps its own filters (spec W1 › Bộ lọc): Đang chờ starts at "Cần admin", Đã xử lý at
// "Tất cả" with every handler.
export const QUEUE_DEFAULTS: Record<QueueTab, { filters: Filters }> = {
  open: {
    filters: { scope: DEFAULT_SCOPE.open, type: [], reason: [], subject: '' },
  },
  handled: {
    filters: {
      subject: '',
      handled_by: 'all',
      scope: DEFAULT_SCOPE.handled,
      type: [],
      reason: [],
    },
  },
};

const pick = <T extends string>(
  values: string | string[] | undefined,
  allowed: readonly T[],
): T[] =>
  (Array.isArray(values) ? values : []).filter((v): v is T =>
    (allowed as readonly string[]).includes(v),
  );

// A hand-edited URL with an unknown value falls back to the tab's default, never a 40001.
export function filterOf(
  tab: QueueTab,
  filters: Filters,
  q: string,
): ReportFilter {
  const scopes: readonly string[] =
    tab === 'open'
      ? AdminReportScope.options
      : AdminReportScope.options.filter((s) => s !== 'needs_admin');
  const scope = scopes.includes(filters.scope as string)
    ? (filters.scope as AdminReportScope)
    : DEFAULT_SCOPE[tab];
  const handler = filters.handled_by;
  const subject = filters.subject;
  return {
    status: tab,
    scope,
    type: pick(filters.type, ReportTargetType.options),
    reason: pick(filters.reason, ReportReason.options),
    ...(tab === 'handled' &&
      typeof handler === 'string' &&
      /^(moderator|admin:\d{1,20})$/.test(handler) && { handled_by: handler }),
    // "Xem {n} việc đã xử lý về …" of S-ADM-USR-02 (#34 C16).
    ...(typeof subject === 'string' &&
      /^\d{1,20}$/.test(subject) && { subject }),
    ...(q.trim() && { q: q.trim() }),
  };
}

// What an empty page shows (spec W1 › Trạng thái). `missingCase`: "#999" + Enter found nothing
// and the box still says so.
export type EmptyKind =
  | { kind: 'case-not-found'; caseNo: number }
  | { kind: 'search'; q: string }
  | { kind: 'filtered' }
  | { kind: 'queue-clear'; notDue: number } // `empty`: the mascot, no table
  | { kind: 'none-handled' };

export function emptyKind(
  tab: QueueTab,
  q: string,
  filtered: boolean,
  notDue: number | null,
  missingCase: number | null,
): EmptyKind {
  const typed = q.trim();
  if (missingCase !== null)
    return { kind: 'case-not-found', caseNo: missingCase };
  if (typed) return { kind: 'search', q: typed };
  if (filtered) return { kind: 'filtered' };
  return tab === 'open'
    ? { kind: 'queue-clear', notDue: notDue ?? 0 }
    : { kind: 'none-handled' };
}

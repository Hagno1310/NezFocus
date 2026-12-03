import type {
  ReportFilter,
  ReportListParams,
} from '../../domain/reports/AdminReportsRepository';

const all = ['admin', 'reports'] as const;

// "Làm mới" and every decision invalidate `all`: the list, the queue for CasePager and the badge.
export const reportKeys = {
  all,
  list: (params: ReportListParams) => [...all, 'list', params] as const,
  caseNos: (filter: ReportFilter) => [...all, 'case-nos', filter] as const,
  // C-42: the badge reloads on every page change, so the path is part of the key.
  counts: (path: string) => [...all, 'counts', path] as const,
  detail: (caseNo: number) => [...all, 'detail', caseNo] as const,
};

export const adminAccountsKey = ['admin', 'accounts'] as const;

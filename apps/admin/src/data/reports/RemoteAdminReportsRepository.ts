import {
  AdminAccountRoutes,
  AdminReportRoutes,
  type AdminAccountList,
  type AdminReportActionRequest,
  type AdminReportCaseNos,
  type AdminReportCounts,
  type AdminReportDetail,
  type AdminReportListResponse,
} from '@nezfocus/shared';
import type {
  AdminReportsRepository,
  ReportFilter,
  ReportListParams,
} from '../../domain/reports/AdminReportsRepository';
import type { ApiClient } from '../api/client';

// Lists go as "type=message,user"; empty filters stay out of the URL.
export function reportQuery(params: ReportFilter | ReportListParams): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue;
    if (Array.isArray(value)) {
      if (value.length) search.set(key, value.join(','));
    } else search.set(key, String(value));
  }
  return search.toString();
}

export class RemoteAdminReportsRepository implements AdminReportsRepository {
  constructor(private readonly api: ApiClient) {}

  list(params: ReportListParams) {
    return this.api.get<AdminReportListResponse>(
      `${AdminReportRoutes.list}?${reportQuery(params)}`,
    );
  }

  caseNos(filter: ReportFilter) {
    return this.api.get<AdminReportCaseNos>(
      `${AdminReportRoutes.caseNos}?${reportQuery(filter)}`,
    );
  }

  counts() {
    return this.api.get<AdminReportCounts>(AdminReportRoutes.counts);
  }

  detail(caseNo: number) {
    return this.api.get<AdminReportDetail>(
      AdminReportRoutes.one.replace(':caseNo', String(caseNo)),
    );
  }

  act(caseNo: number, body: AdminReportActionRequest) {
    return this.api.post<AdminReportDetail>(
      AdminReportRoutes.actions.replace(':caseNo', String(caseNo)),
      body,
    );
  }

  admins() {
    return this.api.get<AdminAccountList>(AdminAccountRoutes.list);
  }
}

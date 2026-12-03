import type {
  AdminAccountList,
  AdminReportCaseNos,
  AdminReportCounts,
  AdminReportDetail,
  AdminReportListResponse,
  AdminReportScope,
  AdminReportStatus,
  ReportReason,
  ReportTargetType,
} from '@nezfocus/shared';

// The queue's filters as the API takes them (SRS 5.3 GET /admin/reports, CR-29).
export type ReportFilter = {
  status: AdminReportStatus;
  scope: AdminReportScope;
  type: ReportTargetType[];
  reason: ReportReason[];
  handled_by?: string; // "admin:123" | "moderator"
  q?: string;
};

export type ReportListParams = ReportFilter & {
  page: number;
  page_size: number;
};

export interface AdminReportsRepository {
  list(params: ReportListParams): Promise<AdminReportListResponse>;
  caseNos(filter: ReportFilter): Promise<AdminReportCaseNos>;
  counts(): Promise<AdminReportCounts>;
  detail(caseNo: number): Promise<AdminReportDetail>;
  admins(): Promise<AdminAccountList>;
}

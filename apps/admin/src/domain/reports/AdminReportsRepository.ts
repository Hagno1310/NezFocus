import type {
  AdminAccountList,
  AdminReportActionRequest,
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
  subject?: string; // a user's cases (CR-29 C16)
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
  // REQ-ADMIN-03: one decision, answered with the case closed and its receipt.
  act(
    caseNo: number,
    body: AdminReportActionRequest,
  ): Promise<AdminReportDetail>;
  admins(): Promise<AdminAccountList>;
}

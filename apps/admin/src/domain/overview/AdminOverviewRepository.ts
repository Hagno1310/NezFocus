import type { AdminOverview, AdminOverviewRange } from '@nezfocus/shared';

// SRS 5.3 GET /admin/overview (REQ-ADMIN-02).
export interface AdminOverviewRepository {
  overview(range: AdminOverviewRange): Promise<AdminOverview>;
}

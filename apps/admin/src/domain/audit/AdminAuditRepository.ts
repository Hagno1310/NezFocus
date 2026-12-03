import type { AdminAccountList, AdminAuditLogPage } from '@nezfocus/shared';
import type { AuditListParams } from './auditText';

// SRS 5.3 GET /admin/audit-logs (REQ-ADMIN-06) and GET /admin/accounts (the "Người làm" menu).
export interface AdminAuditRepository {
  list(params: AuditListParams): Promise<AdminAuditLogPage>;
  admins(): Promise<AdminAccountList>;
}

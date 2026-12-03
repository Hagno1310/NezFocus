import {
  AdminAccountRoutes,
  AdminAuditLogRoutes,
  type AdminAccountList,
  type AdminAuditLogPage,
} from '@nezfocus/shared';
import type { AdminAuditRepository } from '../../domain/audit/AdminAuditRepository';
import type { AuditListParams } from '../../domain/audit/auditText';
import type { ApiClient } from '../api/client';
import { reportQuery } from '../reports/RemoteAdminReportsRepository';

export class RemoteAdminAuditRepository implements AdminAuditRepository {
  constructor(private readonly api: ApiClient) {}

  list(params: AuditListParams) {
    return this.api.get<AdminAuditLogPage>(
      `${AdminAuditLogRoutes.list}?${reportQuery(params)}`,
    );
  }

  admins() {
    return this.api.get<AdminAccountList>(AdminAccountRoutes.list);
  }
}

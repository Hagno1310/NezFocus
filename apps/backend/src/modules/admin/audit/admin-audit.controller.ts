import { Get, Query } from '@nestjs/common';
import {
  AdminAuditLogQuery,
  AdminAuditLogRoutes,
  type AdminAuditLogPage,
} from '@nezfocus/shared';
import { ZodValidationPipe } from '../../../common/zod-validation.pipe.js';
import { AdminController } from '../admin.decorators.js';
import { AdminAuditService } from './admin-audit.service.js';

// REQ-ADMIN-06, SRS 5.3 Admin. GET only (AC3): no route edits or deletes a row, and reading is
// not logged.
@AdminController()
export class AdminAuditController {
  constructor(private readonly audit: AdminAuditService) {}

  @Get(AdminAuditLogRoutes.list)
  list(
    @Query(new ZodValidationPipe(AdminAuditLogQuery))
    query: AdminAuditLogQuery,
  ): Promise<AdminAuditLogPage> {
    return this.audit.list(query);
  }
}

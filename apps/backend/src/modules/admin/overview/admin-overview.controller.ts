import { Get, Query } from '@nestjs/common';
import {
  AdminOverviewQuery,
  AdminOverviewRoutes,
  type AdminOverview,
  type AdminOverviewRange,
} from '@nezfocus/shared';
import { ZodValidationPipe } from '../../../common/zod-validation.pipe.js';
import { AdminController } from '../admin.decorators.js';
import { AdminOverviewService } from './admin-overview.service.js';

// REQ-ADMIN-02, SRS 5.3 Admin: computed on each call, never cached (W3 "Làm mới").
@AdminController()
export class AdminOverviewController {
  constructor(private readonly overview: AdminOverviewService) {}

  @Get(AdminOverviewRoutes.overview)
  get(
    @Query(new ZodValidationPipe(AdminOverviewQuery))
    query: {
      range: AdminOverviewRange;
    },
  ): Promise<AdminOverview> {
    return this.overview.overview(query.range);
  }
}

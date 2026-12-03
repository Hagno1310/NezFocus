import { Module } from '@nestjs/common';
import { AdminModule } from '../admin.module.js';
import { AdminReportsModule } from '../reports/admin-reports.module.js';
import { AdminOverviewController } from './admin-overview.controller.js';
import { AdminOverviewRepository } from './admin-overview.repository.js';
import { AdminOverviewService } from './admin-overview.service.js';

// REQ-ADMIN-02: the overview of the admin web (W3).
@Module({
  imports: [AdminModule, AdminReportsModule],
  controllers: [AdminOverviewController],
  providers: [AdminOverviewRepository, AdminOverviewService],
})
export class AdminOverviewModule {}

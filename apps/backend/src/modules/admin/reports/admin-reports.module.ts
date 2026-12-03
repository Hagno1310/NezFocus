import { Module } from '@nestjs/common';
import { ReportsModule } from '../../safety/reports.module.js';
import { UsersModule } from '../../users/users.module.js';
import { AdminModule } from '../admin.module.js';
import { AdminModerationModule } from '../moderation/admin-moderation.module.js';
import { AdminReportsController } from './admin-reports.controller.js';
import { AdminReportsRepository } from './admin-reports.repository.js';
import { AdminReportsService } from './admin-reports.service.js';

// REQ-ADMIN-03: the platform-wide report queue of the admin web (W1).
@Module({
  imports: [AdminModule, AdminModerationModule, ReportsModule, UsersModule],
  controllers: [AdminReportsController],
  providers: [AdminReportsRepository, AdminReportsService],
  exports: [AdminReportsRepository, AdminReportsService],
})
export class AdminReportsModule {}

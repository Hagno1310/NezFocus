import { Module } from '@nestjs/common';
import { ReportsModule } from '../../safety/reports.module.js';
import { AdminModule } from '../admin.module.js';
import { AdminModerationModule } from '../moderation/admin-moderation.module.js';
import { AdminReportsModule } from '../reports/admin-reports.module.js';
import { AdminServersController } from './admin-servers.controller.js';
import { AdminServersRepository } from './admin-servers.repository.js';
import { AdminServersService } from './admin-servers.service.js';

// REQ-ADMIN-05: the servers of the admin web (W2).
@Module({
  imports: [
    AdminModule,
    AdminModerationModule,
    AdminReportsModule,
    ReportsModule,
  ],
  controllers: [AdminServersController],
  providers: [AdminServersRepository, AdminServersService],
})
export class AdminServersModule {}

import { Module } from '@nestjs/common';
import { ServersModule } from '../servers/servers.module.js';
import { ReportsController } from './reports.controller.js';
import { ReportsListener } from './reports.listener.js';
import { ReportsRepository } from './reports.repository.js';
import { ReportsService } from './reports.service.js';

// REQ-SAFE-01. Apart from the global SafetyModule (audit log), which ServersModule uses:
// reports need ServersModule's ModerationService, so importing it there would be a cycle.
@Module({
  imports: [ServersModule],
  controllers: [ReportsController],
  providers: [ReportsRepository, ReportsService, ReportsListener],
  exports: [ReportsService],
})
export class ReportsModule {}

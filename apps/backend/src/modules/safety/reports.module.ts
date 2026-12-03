import { Module } from '@nestjs/common';
import { ServersModule } from '../servers/servers.module.js';
import { ReportsController } from './reports.controller.js';
import { ReportsListener } from './reports.listener.js';
import { ReportsRepository } from './reports.repository.js';
import { ReportsService } from './reports.service.js';

// Not in SafetyModule: ServersModule uses that one, and reports need its ModerationService (cycle).
@Module({
  imports: [ServersModule],
  controllers: [ReportsController],
  providers: [ReportsRepository, ReportsService, ReportsListener],
  exports: [ReportsService, ReportsRepository],
})
export class ReportsModule {}

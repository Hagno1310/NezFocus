import { Module } from '@nestjs/common';
import { AdminModule } from '../admin.module.js';
import { AdminAuditController } from './admin-audit.controller.js';
import { AdminAuditRepository } from './admin-audit.repository.js';
import { AdminAuditService } from './admin-audit.service.js';

// REQ-ADMIN-06: the admin log of the admin web (W3 "Nhật ký").
@Module({
  imports: [AdminModule],
  controllers: [AdminAuditController],
  providers: [AdminAuditRepository, AdminAuditService],
})
export class AdminAuditModule {}

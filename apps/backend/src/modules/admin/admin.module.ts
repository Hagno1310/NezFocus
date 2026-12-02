import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { AdminAccountsRepository } from './admin-accounts.repository.js';
import { AdminAccountsService } from './admin-accounts.service.js';
import { AdminAuthController } from './admin-auth.controller.js';
import { AdminAuthService } from './admin-auth.service.js';
import { AdminSessionGuard } from './admin-session.guard.js';
import { AdminSessionsRepository } from './admin-sessions.repository.js';

// REQ-ADMIN-*, SRS 4.11: the admin web's API. Admin accounts never meet user accounts (DEC-44).
@Module({
  imports: [AuthModule],
  controllers: [AdminAuthController],
  providers: [
    AdminAuthService,
    AdminAccountsService,
    AdminAccountsRepository,
    AdminSessionsRepository,
    AdminSessionGuard,
  ],
  exports: [AdminAccountsService, AdminSessionGuard, AdminAuthService],
})
export class AdminModule {}

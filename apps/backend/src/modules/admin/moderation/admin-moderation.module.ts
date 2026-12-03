import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/auth.module.js';
import { ServerLifecycleModule } from '../../servers/server-lifecycle.module.js';
import { ServersModule } from '../../servers/servers.module.js';
import { UsersModule } from '../../users/users.module.js';
import { AccountSuspensionService } from './account-suspension.service.js';
import { PlatformAuditLog } from './platform-audit-log.js';
import { ServerRemovalService } from './server-removal.service.js';

// REQ-SAFE-02, REQ-ADMIN-03…05: what an admin does to an account or a server, shared by the
// report queue (W1) and the user / server pages (W2).
@Module({
  imports: [AuthModule, UsersModule, ServersModule, ServerLifecycleModule],
  providers: [AccountSuspensionService, ServerRemovalService, PlatformAuditLog],
  exports: [AccountSuspensionService, ServerRemovalService, PlatformAuditLog],
})
export class AdminModerationModule {}

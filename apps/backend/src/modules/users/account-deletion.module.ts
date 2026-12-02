import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { ServersModule } from '../servers/servers.module.js';
import { TasksModule } from '../study/tasks/tasks.module.js';
import { AccountDeletionController } from './account-deletion.controller.js';
import { AccountDeletionRepository } from './account-deletion.repository.js';
import { AccountDeletionService } from './account-deletion.service.js';
import { UsersModule } from './users.module.js';

// REQ-AUTH-10. Apart from UsersModule because it needs AuthModule (the password again, the
// sessions), and AuthModule already imports UsersModule.
@Module({
  imports: [UsersModule, AuthModule, ServersModule, TasksModule],
  controllers: [AccountDeletionController],
  providers: [AccountDeletionRepository, AccountDeletionService],
})
export class AccountDeletionModule {}

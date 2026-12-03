import { Module } from '@nestjs/common';
import { NotificationsModule } from '../../notifications/notifications.module.js';
import { UsersModule } from '../../users/users.module.js';
import { AdminModule } from '../admin.module.js';
import { AdminModerationModule } from '../moderation/admin-moderation.module.js';
import { AdminReportsModule } from '../reports/admin-reports.module.js';
import { AdminUsersController } from './admin-users.controller.js';
import { AdminUsersRepository } from './admin-users.repository.js';
import { AdminUsersService } from './admin-users.service.js';

// REQ-ADMIN-04: the users of the admin web (W2).
@Module({
  imports: [
    AdminModule,
    AdminModerationModule,
    AdminReportsModule,
    NotificationsModule,
    UsersModule,
  ],
  controllers: [AdminUsersController],
  providers: [AdminUsersRepository, AdminUsersService],
})
export class AdminUsersModule {}

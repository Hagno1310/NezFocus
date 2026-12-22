import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { CommonModule } from './common/common.module.js';
import { validateEnv } from './config/env.js';
import { DbModule } from './db/db.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { GatewayModule } from './modules/gateway/gateway.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { MessagingModule } from './modules/messaging/messaging.module.js';
import { NotificationsModule } from './modules/notifications/notifications.module.js';
import { PermissionsModule } from './modules/permissions/permissions.module.js';
import { AccountDeletionModule } from './modules/users/account-deletion.module.js';
import { ServerLifecycleModule } from './modules/servers/server-lifecycle.module.js';
import { ServersModule } from './modules/servers/servers.module.js';
import { StorageModule } from './modules/storage/storage.module.js';
import { StudyModule } from './modules/study/study.module.js';
import { TasksModule } from './modules/study/tasks/tasks.module.js';
import { FriendsModule } from './modules/friends/friends.module.js';
import { DmModule } from './modules/channels/dm.module.js';
import { RedisModule } from './redis/redis.module.js';
import { VoiceModule } from './modules/voice/voice.module.js';
import { CallsModule } from './modules/calls/calls.module.js';
import { SafetyModule } from './modules/safety/safety.module.js';
import { ReportsModule } from './modules/safety/reports.module.js';
import { AdminModule } from './modules/admin/admin.module.js';
import { AdminReportsModule } from './modules/admin/reports/admin-reports.module.js';
import { AdminUsersModule } from './modules/admin/users/admin-users.module.js';
import { AdminServersModule } from './modules/admin/servers/admin-servers.module.js';
import { AdminOverviewModule } from './modules/admin/overview/admin-overview.module.js';
import { AdminAuditModule } from './modules/admin/audit/admin-audit.module.js';
import { OpenApiModule } from './openapi/openapi.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    CommonModule,
    EventEmitterModule.forRoot(), // DEC-14: in-process domain events (SRS 7.5.1)
    DbModule,
    RedisModule,
    StorageModule,
    GatewayModule,
    PermissionsModule,
    HealthModule,
    AuthModule,
    StudyModule,
    TasksModule,
    ServersModule,
    ServerLifecycleModule,
    AccountDeletionModule,
    MessagingModule,
    FriendsModule,
    DmModule,
    NotificationsModule,
    VoiceModule,
    CallsModule,
    SafetyModule,
    ReportsModule,
    AdminModule,
    AdminReportsModule,
    AdminUsersModule,
    AdminServersModule,
    AdminOverviewModule,
    AdminAuditModule,
    OpenApiModule.forEnv(process.env.NODE_ENV),
  ],
})
export class AppModule {}

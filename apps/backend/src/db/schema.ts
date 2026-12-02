// Re-export every module's tables here so drizzle-kit sees them (SRS 8.2).
export * from '../modules/users/users.schema.js';
export * from '../modules/auth/auth.schema.js';
export * from '../modules/study/study.schema.js';
export * from '../modules/study/solo.schema.js';
export * from '../modules/study/focus.schema.js';
export * from '../modules/study/tasks/tasks.schema.js';
export * from '../modules/servers/servers.schema.js';
export * from '../modules/attachments/attachments.schema.js';
export * from '../modules/users/user-server-settings.schema.js';
export * from '../modules/messaging/messages.schema.js';
export * from '../modules/notifications/notifications.schema.js';
export * from '../modules/notifications/push-tokens.schema.js';
export * from '../modules/friends/friends.schema.js';
export * from '../modules/channels/dm.schema.js';
export * from '../modules/safety/audit-log.schema.js';
export * from '../modules/safety/reports.schema.js';
export * from '../modules/calls/calls.schema.js';

import { Global, Module } from '@nestjs/common';
import { DbPermissionService } from './db-permission.service.js';
import { PermissionCache } from './permission-cache.js';
import { PermissionService } from './permission.service.js';
import { PermissionsRepository } from './permissions.repository.js';

// WORKFLOW 4.3: other modules inject PermissionService, and PermissionCache to invalidate.
// DbPermissionService for the role-only bits and hierarchy reports need (REQ-SAFE-01).
@Global()
@Module({
  providers: [
    PermissionsRepository,
    PermissionCache,
    DbPermissionService,
    { provide: PermissionService, useExisting: DbPermissionService },
  ],
  exports: [PermissionService, PermissionCache, DbPermissionService],
})
export class PermissionsModule {}

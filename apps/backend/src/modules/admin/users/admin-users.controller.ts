import { Body, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import {
  AdminUserListQuery,
  AdminUserResetProfileRequest,
  AdminUserRoutes,
  AdminUserSuspendRequest,
  AdminUserUnsuspendRequest,
  SnowflakeId,
  type AdminUserActionResult,
  type AdminUserDetail,
  type AdminUserListParams,
  type AdminUserListResponse,
  type AdminUserResetProfileBody,
  type AdminUserSuspendBody,
  type AdminUserUnsuspendBody,
} from '@nezfocus/shared';
import { ZodValidationPipe } from '../../../common/zod-validation.pipe.js';
import type { AdminContext } from '../admin-auth.service.js';
import { AdminController, CurrentAdmin } from '../admin.decorators.js';
import { AdminUsersService } from './admin-users.service.js';

const idParam = new ZodValidationPipe(SnowflakeId);

// REQ-ADMIN-04, SRS 5.3 Admin. No messages, DMs or friends of the user here (SRS 4.11, AC3).
@AdminController()
export class AdminUsersController {
  constructor(private readonly users: AdminUsersService) {}

  @Get(AdminUserRoutes.list)
  list(
    @Query(new ZodValidationPipe(AdminUserListQuery))
    query: AdminUserListParams,
  ): Promise<AdminUserListResponse> {
    return this.users.list(query);
  }

  @Get(AdminUserRoutes.one)
  one(@Param('id', idParam) id: string): Promise<AdminUserDetail> {
    return this.users.detail(BigInt(id));
  }

  @Post(AdminUserRoutes.suspend)
  @HttpCode(200)
  suspend(
    @CurrentAdmin() admin: AdminContext,
    @Param('id', idParam) id: string,
    @Body(new ZodValidationPipe(AdminUserSuspendRequest))
    body: AdminUserSuspendBody,
  ): Promise<AdminUserActionResult> {
    return this.users.suspend(admin.adminId, BigInt(id), body);
  }

  @Post(AdminUserRoutes.unsuspend)
  @HttpCode(200)
  unsuspend(
    @CurrentAdmin() admin: AdminContext,
    @Param('id', idParam) id: string,
    @Body(new ZodValidationPipe(AdminUserUnsuspendRequest))
    body: AdminUserUnsuspendBody,
  ): Promise<AdminUserActionResult> {
    return this.users.unsuspend(admin.adminId, BigInt(id), body);
  }

  @Post(AdminUserRoutes.resetProfile)
  @HttpCode(200)
  resetProfile(
    @CurrentAdmin() admin: AdminContext,
    @Param('id', idParam) id: string,
    @Body(new ZodValidationPipe(AdminUserResetProfileRequest))
    body: AdminUserResetProfileBody,
  ): Promise<AdminUserActionResult> {
    return this.users.resetProfile(admin.adminId, BigInt(id), body);
  }
}

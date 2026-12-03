import { Body, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import {
  AdminServerListQuery,
  AdminServerRemoveRequest,
  AdminServerRoutes,
  SnowflakeId,
  type AdminServerActionResult,
  type AdminServerDetail,
  type AdminServerListParams,
  type AdminServerListResponse,
  type AdminServerRemoveBody,
} from '@nezfocus/shared';
import { ZodValidationPipe } from '../../../common/zod-validation.pipe.js';
import type { AdminContext } from '../admin-auth.service.js';
import { AdminController, CurrentAdmin } from '../admin.decorators.js';
import { AdminServersService } from './admin-servers.service.js';

const idParam = new ZodValidationPipe(SnowflakeId);

// REQ-ADMIN-05, SRS 5.3 Admin. No channel content and no member list (SRS 4.11).
@AdminController()
export class AdminServersController {
  constructor(private readonly servers: AdminServersService) {}

  @Get(AdminServerRoutes.list)
  list(
    @Query(new ZodValidationPipe(AdminServerListQuery))
    query: AdminServerListParams,
  ): Promise<AdminServerListResponse> {
    return this.servers.list(query);
  }

  @Get(AdminServerRoutes.one)
  one(@Param('id', idParam) id: string): Promise<AdminServerDetail> {
    return this.servers.detail(BigInt(id));
  }

  @Post(AdminServerRoutes.remove)
  @HttpCode(200)
  remove(
    @CurrentAdmin() admin: AdminContext,
    @Param('id', idParam) id: string,
    @Body(new ZodValidationPipe(AdminServerRemoveRequest))
    body: AdminServerRemoveBody,
  ): Promise<AdminServerActionResult> {
    return this.servers.remove(admin.adminId, BigInt(id), body);
  }
}

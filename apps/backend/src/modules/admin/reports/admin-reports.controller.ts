import { Body, Get, HttpCode, Param, Post, Query, Res } from '@nestjs/common';
import {
  ATTACHMENT_VARIANTS,
  AdminAccountRoutes,
  AdminReportActionRequest,
  AdminReportFilter,
  AdminReportListQuery,
  AdminReportRoutes,
  SnowflakeId,
  type AdminAccountList,
  type AdminReportActionBody,
  type AdminReportCaseNos,
  type AdminReportCounts,
  type AdminReportDetail,
  type AdminReportListResponse,
  type AttachmentVariant,
} from '@nezfocus/shared';
import type { Response } from 'express';
import { z } from 'zod';
import { ZodValidationPipe } from '../../../common/zod-validation.pipe.js';
import type { AdminContext } from '../admin-auth.service.js';
import { AdminController, CurrentAdmin } from '../admin.decorators.js';
import { AdminReportsService } from './admin-reports.service.js';

const caseNoParam = new ZodValidationPipe(
  z.coerce.number().int().min(1).max(999_999_999),
);
const idParam = new ZodValidationPipe(SnowflakeId);
const variantParam = new ZodValidationPipe(z.enum(ATTACHMENT_VARIANTS));

// REQ-ADMIN-03, SRS 5.3 Admin. The admin reads only the evidence a report kept and the
// reported thing itself, never a channel's history (SRS 4.11).
@AdminController()
export class AdminReportsController {
  constructor(private readonly reports: AdminReportsService) {}

  @Get(AdminReportRoutes.list)
  list(
    @Query(new ZodValidationPipe(AdminReportListQuery))
    query: AdminReportListQuery,
  ): Promise<AdminReportListResponse> {
    return this.reports.list(query);
  }

  @Get(AdminReportRoutes.caseNos)
  caseNos(
    @Query(new ZodValidationPipe(AdminReportFilter)) filter: AdminReportFilter,
  ): Promise<AdminReportCaseNos> {
    return this.reports.caseNos(filter);
  }

  @Get(AdminReportRoutes.counts)
  counts(): Promise<AdminReportCounts> {
    return this.reports.counts();
  }

  @Get(AdminAccountRoutes.list)
  admins(): Promise<AdminAccountList> {
    return this.reports.admins();
  }

  @Get(AdminReportRoutes.one)
  one(
    @Param('caseNo', caseNoParam) caseNo: number,
  ): Promise<AdminReportDetail> {
    return this.reports.detail(caseNo);
  }

  @Post(AdminReportRoutes.actions)
  @HttpCode(200)
  act(
    @CurrentAdmin() admin: AdminContext,
    @Param('caseNo', caseNoParam) caseNo: number,
    @Body(new ZodValidationPipe(AdminReportActionRequest))
    body: AdminReportActionBody,
  ): Promise<AdminReportDetail> {
    return this.reports.act(admin.adminId, caseNo, body);
  }

  @Get(AdminReportRoutes.file)
  async file(
    @Param('caseNo', caseNoParam) caseNo: number,
    @Param('attachmentId', idParam) attachmentId: string,
    @Param('variant', variantParam) variant: AttachmentVariant,
    @Res() res: Response,
  ) {
    const url = await this.reports.fileUrl(
      caseNo,
      BigInt(attachmentId),
      variant,
    );
    res.setHeader('Cache-Control', 'no-store');
    res.redirect(302, url);
  }
}

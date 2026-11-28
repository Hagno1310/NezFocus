import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  ATTACHMENT_VARIANTS,
  CreateReportRequest,
  ReportActionRequest,
  ReportListQuery,
  ReportRoutes,
  SnowflakeId,
  type AttachmentVariant,
  type ReportListResponse,
  type ReportTargetDetail,
} from '@nezfocus/shared';
import { z } from 'zod';
import { Idempotent } from '../../common/idempotency.js';
import { ZodValidationPipe } from '../../common/zod-validation.pipe.js';
import { CurrentUser, type AuthUser } from '../auth/auth.decorators.js';
import { ReportsService } from './reports.service.js';

const idParam = new ZodValidationPipe(SnowflakeId);
const variantParam = new ZodValidationPipe(z.enum(ATTACHMENT_VARIANTS));

// SRS 5.3 Safety (REQ-SAFE-01, CR-28 #43).
@Controller()
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Post(ReportRoutes.create)
  @Idempotent()
  @HttpCode(204)
  create(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(CreateReportRequest))
    body: z.output<typeof CreateReportRequest>,
  ): Promise<void> {
    return this.reports.create(user.userId, body);
  }

  @Get(ReportRoutes.list)
  list(
    @CurrentUser() user: AuthUser,
    @Param('id', idParam) id: string,
    @Query(new ZodValidationPipe(ReportListQuery)) query: ReportListQuery,
  ): Promise<ReportListResponse> {
    return this.reports.list(user.userId, BigInt(id), query);
  }

  @Get(ReportRoutes.one)
  one(
    @CurrentUser() user: AuthUser,
    @Param('id', idParam) id: string,
    @Param('targetId', idParam) targetId: string,
  ): Promise<ReportTargetDetail> {
    return this.reports.detail(user.userId, BigInt(id), BigInt(targetId));
  }

  // Like AttachmentsController.file: the redirect is never cached, its URL expires.
  @Get(ReportRoutes.file)
  async file(
    @CurrentUser() user: AuthUser,
    @Param('id', idParam) id: string,
    @Param('targetId', idParam) targetId: string,
    @Param('attachmentId', idParam) attachmentId: string,
    @Param('variant', variantParam) variant: AttachmentVariant,
    @Res() res: Response,
  ) {
    const url = await this.reports.fileUrl(
      user.userId,
      BigInt(id),
      BigInt(targetId),
      BigInt(attachmentId),
      variant,
    );
    res.setHeader('Cache-Control', 'no-store');
    res.redirect(302, url);
  }

  @Post(ReportRoutes.actions)
  @HttpCode(200)
  act(
    @CurrentUser() user: AuthUser,
    @Param('id', idParam) id: string,
    @Param('targetId', idParam) targetId: string,
    @Body(new ZodValidationPipe(ReportActionRequest))
    body: z.output<typeof ReportActionRequest>,
  ): Promise<ReportTargetDetail> {
    return this.reports.act(user.userId, BigInt(id), BigInt(targetId), body);
  }
}

import { Body, Controller, HttpCode, Param, Post, Res } from '@nestjs/common';
import {
  CallRoutes,
  CreateCallRequest,
  SnowflakeId,
  type Call,
} from '@nezfocus/shared';
import type { Response } from 'express';
import { ZodValidationPipe } from '../../common/zod-validation.pipe.js';
import { CurrentUser, type AuthUser } from '../auth/auth.decorators.js';
import { CallsService } from './calls.service.js';

const Id = new ZodValidationPipe(SnowflakeId);

@Controller()
export class CallsController {
  constructor(private readonly calls: CallsService) {}

  // 201 new call (busy included), 200 the call already going on in this DM.
  @Post(CallRoutes.create)
  async create(
    @CurrentUser() user: AuthUser,
    @Param('id', Id) channelId: string,
    @Body(new ZodValidationPipe(CreateCallRequest)) body: CreateCallRequest,
    @Res({ passthrough: true }) res: Response,
  ): Promise<Call> {
    const { call, created } = await this.calls.create(
      user.userId,
      BigInt(channelId),
      body.has_video ?? false,
    );
    res.status(created ? 201 : 200);
    return call;
  }

  @Post(CallRoutes.accept)
  @HttpCode(200)
  accept(@CurrentUser() user: AuthUser, @Param('id', Id) id: string) {
    return this.calls.accept(user.userId, BigInt(id));
  }

  @Post(CallRoutes.decline)
  @HttpCode(200)
  decline(@CurrentUser() user: AuthUser, @Param('id', Id) id: string) {
    return this.calls.decline(user.userId, BigInt(id));
  }

  @Post(CallRoutes.end)
  @HttpCode(200)
  end(@CurrentUser() user: AuthUser, @Param('id', Id) id: string) {
    return this.calls.hangUp(user.userId, BigInt(id));
  }
}

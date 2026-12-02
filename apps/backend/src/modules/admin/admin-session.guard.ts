import {
  Injectable,
  SetMetadata,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ADMIN_SESSION_COOKIE, ErrorCode } from '@nezfocus/shared';
import type { Request, Response } from 'express';
import { AppError } from '../../common/app-error.js';
import { AdminAuthService, type AdminContext } from './admin-auth.service.js';

const IS_ADMIN_PUBLIC = 'admin:public';

export type AdminRequest = Request & { admin?: AdminContext };

// Reachable without an admin session (sign-in, sign-out); an app token still gets 40401.
export const AdminPublic = () => SetMetadata(IS_ADMIN_PUBLIC, true);

@Injectable()
export class AdminSessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auth: AdminAuthService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const http = ctx.switchToHttp();
    const req = http.getRequest<AdminRequest>();
    // REQ-ADMIN-01 AC5 / SAFE-02 AC2: a request carrying an app token learns nothing, not even
    // that the route exists; same answer with a valid admin cookie alongside.
    if (req.header('authorization'))
      throw new AppError(ErrorCode.NotFound, 'Not found');
    // Admin data must not stay in a browser or proxy cache (spec W4).
    http.getResponse<Response>().setHeader('Cache-Control', 'no-store');

    const isPublic = this.reflector.getAllAndOverride<boolean>(
      IS_ADMIN_PUBLIC,
      [ctx.getHandler(), ctx.getClass()],
    );
    if (isPublic) return true;
    const cookies = req.cookies as Record<string, string> | undefined;
    req.admin = await this.auth.authenticate(cookies?.[ADMIN_SESSION_COOKIE]);
    return true;
  }
}

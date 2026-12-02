import { Body, Get, HttpCode, Post, Req, Res } from '@nestjs/common';
import {
  ADMIN_SESSION_COOKIE,
  AdminAuthRoutes,
  AdminLoginRequest,
  type AdminSessionResponse,
} from '@nezfocus/shared';
import type { CookieOptions, Request, Response } from 'express';
import { ZodValidationPipe } from '../../common/zod-validation.pipe.js';
import { AdminAuthService, type AdminContext } from './admin-auth.service.js';
import {
  AdminController,
  AdminPublic,
  CurrentAdmin,
} from './admin.decorators.js';

// SRS 5.3: HttpOnly, Secure, SameSite=Strict; sent only to the admin API.
const cookieOptions = (expires?: Date): CookieOptions => ({
  httpOnly: true,
  secure: true,
  sameSite: 'strict',
  path: '/api/v1/admin',
  ...(expires && { expires }),
});

@AdminController()
export class AdminAuthController {
  constructor(private readonly auth: AdminAuthService) {}

  @AdminPublic()
  @Post(AdminAuthRoutes.login)
  @HttpCode(200)
  async login(
    @Body(new ZodValidationPipe(AdminLoginRequest)) body: AdminLoginRequest,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AdminSessionResponse> {
    const { token, session } = await this.auth.login(body, req.ip ?? 'unknown');
    res.cookie(
      ADMIN_SESSION_COOKIE,
      token,
      cookieOptions(new Date(session.expires_at)),
    );
    return session;
  }

  @AdminPublic()
  @Post(AdminAuthRoutes.logout)
  @HttpCode(204)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    const cookies = req.cookies as Record<string, string> | undefined;
    await this.auth.logout(cookies?.[ADMIN_SESSION_COOKIE]);
    res.clearCookie(ADMIN_SESSION_COOKIE, cookieOptions());
  }

  @Get(AdminAuthRoutes.me)
  me(@CurrentAdmin() admin: AdminContext): AdminSessionResponse {
    return admin.session;
  }
}

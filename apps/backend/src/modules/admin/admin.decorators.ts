import {
  applyDecorators,
  Controller,
  createParamDecorator,
  UseGuards,
  type ExecutionContext,
} from '@nestjs/common';
import { Public } from '../auth/auth.decorators.js';
import type { AdminContext } from './admin-auth.service.js';
import { AdminSessionGuard, type AdminRequest } from './admin-session.guard.js';

export { AdminPublic } from './admin-session.guard.js';

// Every /admin/* controller: the app's bearer guard steps aside (@Public), the admin cookie
// guard takes over (REQ-ADMIN-01, SRS 5.3).
export const AdminController = () =>
  applyDecorators(Controller(), Public(), UseGuards(AdminSessionGuard));

export const CurrentAdmin = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): AdminContext => {
    const admin = ctx.switchToHttp().getRequest<AdminRequest>().admin;
    if (!admin) throw new Error('@CurrentAdmin() on an @AdminPublic() route');
    return admin;
  },
);

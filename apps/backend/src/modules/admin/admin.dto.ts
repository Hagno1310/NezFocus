import {
  ADMIN_SESSION_COOKIE,
  type AdminSessionResponse,
} from '@nezfocus/shared';
import type { Request } from 'express';
import type { AdminContext } from './admin-auth.service.js';

// API JSON is snake_case and ids are strings (SRS 5.2).
export const toAdminSessionJson = ({
  admin,
  expiresAt,
}: Pick<AdminContext, 'admin' | 'expiresAt'>): AdminSessionResponse => ({
  admin: {
    id: admin.id.toString(),
    email: admin.email,
    display_name: admin.displayName,
  },
  expires_at: expiresAt.toISOString(),
});

export const adminSessionToken = (req: Request): string | undefined =>
  (req.cookies as Record<string, string> | undefined)?.[ADMIN_SESSION_COOKIE];

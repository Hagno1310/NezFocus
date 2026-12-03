import type { AdminLoginRequest, AdminSessionResponse } from '@nezfocus/shared';

// REQ-ADMIN-01 · SRS 5.3 Admin. Errors arrive as ApiError (40102, 40302, 40029, 40100 + reason).
export interface AdminAuthRepository {
  login(body: AdminLoginRequest): Promise<AdminSessionResponse>;
  me(): Promise<AdminSessionResponse>;
  logout(): Promise<void>;
}

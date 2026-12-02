import {
  AdminAuthRoutes,
  type AdminLoginRequest,
  type AdminSessionResponse,
} from '@nezfocus/shared';
import type { AdminAuthRepository } from '../../domain/auth/AdminAuthRepository';
import type { ApiClient } from '../api/client';

export class RemoteAdminAuthRepository implements AdminAuthRepository {
  constructor(private readonly api: ApiClient) {}

  login(body: AdminLoginRequest) {
    return this.api.post<AdminSessionResponse>(AdminAuthRoutes.login, body);
  }

  me() {
    return this.api.get<AdminSessionResponse>(AdminAuthRoutes.me);
  }

  logout() {
    return this.api.post<void>(AdminAuthRoutes.logout);
  }
}

import {
  AdminUserRoutes,
  type AdminUserActionResult,
  type AdminUserDetail,
  type AdminUserListResponse,
  type AdminUserResetProfileRequest,
  type AdminUserSuspendRequest,
  type AdminUserUnsuspendRequest,
} from '@nezfocus/shared';
import type {
  AdminUsersRepository,
  UserListParams,
} from '../../domain/users/AdminUsersRepository';
import type { ApiClient } from '../api/client';
import { reportQuery } from '../reports/RemoteAdminReportsRepository';

const path = (route: string, id: string) => route.replace(':id', id);

export class RemoteAdminUsersRepository implements AdminUsersRepository {
  constructor(private readonly api: ApiClient) {}

  list(params: UserListParams) {
    return this.api.get<AdminUserListResponse>(
      `${AdminUserRoutes.list}?${reportQuery(params)}`,
    );
  }

  detail(id: string) {
    return this.api.get<AdminUserDetail>(path(AdminUserRoutes.one, id));
  }

  suspend(id: string, body: AdminUserSuspendRequest) {
    return this.api.post<AdminUserActionResult>(
      path(AdminUserRoutes.suspend, id),
      body,
    );
  }

  unsuspend(id: string, body: AdminUserUnsuspendRequest) {
    return this.api.post<AdminUserActionResult>(
      path(AdminUserRoutes.unsuspend, id),
      body,
    );
  }

  resetProfile(id: string, body: AdminUserResetProfileRequest) {
    return this.api.post<AdminUserActionResult>(
      path(AdminUserRoutes.resetProfile, id),
      body,
    );
  }
}

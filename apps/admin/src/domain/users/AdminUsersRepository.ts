import type {
  AdminUserActionResult,
  AdminUserDetail,
  AdminUserListResponse,
  AdminUserResetProfileRequest,
  AdminUserStatusFilter,
  AdminUserSuspendRequest,
  AdminUserUnsuspendRequest,
  SortDir,
} from '@nezfocus/shared';

// SRS 5.3 GET /admin/users (REQ-ADMIN-04).
export type UserListParams = {
  q?: string;
  status: AdminUserStatusFilter;
  sort: string;
  dir: SortDir;
  page: number;
  page_size: number;
};

export interface AdminUsersRepository {
  list(params: UserListParams): Promise<AdminUserListResponse>;
  detail(id: string): Promise<AdminUserDetail>;
  // Each answers with the page as it is now and the history item of the action (the receipt).
  suspend(
    id: string,
    body: AdminUserSuspendRequest,
  ): Promise<AdminUserActionResult>;
  unsuspend(
    id: string,
    body: AdminUserUnsuspendRequest,
  ): Promise<AdminUserActionResult>;
  resetProfile(
    id: string,
    body: AdminUserResetProfileRequest,
  ): Promise<AdminUserActionResult>;
}

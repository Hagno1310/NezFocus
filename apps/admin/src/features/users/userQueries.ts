import type { UserListParams } from '../../domain/users/AdminUsersRepository';

const all = ['admin', 'users'] as const;

export const userKeys = {
  all,
  list: (params: UserListParams) => [...all, 'list', params] as const,
  detail: (id: string) => [...all, 'detail', id] as const,
};

// What a row hands the user page: the list URL "‹ Người dùng" goes back to.
export type UserLinkState = { from: string };

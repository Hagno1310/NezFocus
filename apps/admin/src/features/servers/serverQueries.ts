import type { ServerListParams } from '../../domain/servers/AdminServersRepository';

const all = ['admin', 'servers'] as const;

export const serverKeys = {
  all,
  list: (params: ServerListParams) => [...all, 'list', params] as const,
  detail: (id: string) => [...all, 'detail', id] as const,
};

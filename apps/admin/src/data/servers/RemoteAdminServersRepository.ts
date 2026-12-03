import {
  AdminServerRoutes,
  type AdminServerActionResult,
  type AdminServerDetail,
  type AdminServerListResponse,
  type AdminServerRemoveRequest,
} from '@nezfocus/shared';
import type {
  AdminServersRepository,
  ServerListParams,
} from '../../domain/servers/AdminServersRepository';
import type { ApiClient } from '../api/client';
import { reportQuery } from '../reports/RemoteAdminReportsRepository';

const path = (route: string, id: string) => route.replace(':id', id);

export class RemoteAdminServersRepository implements AdminServersRepository {
  constructor(private readonly api: ApiClient) {}

  list(params: ServerListParams) {
    return this.api.get<AdminServerListResponse>(
      `${AdminServerRoutes.list}?${reportQuery(params)}`,
    );
  }

  detail(id: string) {
    return this.api.get<AdminServerDetail>(path(AdminServerRoutes.one, id));
  }

  remove(id: string, body: AdminServerRemoveRequest) {
    return this.api.post<AdminServerActionResult>(
      path(AdminServerRoutes.remove, id),
      body,
    );
  }
}

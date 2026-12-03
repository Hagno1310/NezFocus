import {
  AdminOverviewRoutes,
  type AdminOverview,
  type AdminOverviewRange,
} from '@nezfocus/shared';
import type { AdminOverviewRepository } from '../../domain/overview/AdminOverviewRepository';
import type { ApiClient } from '../api/client';

export class RemoteAdminOverviewRepository implements AdminOverviewRepository {
  constructor(private readonly api: ApiClient) {}

  overview(range: AdminOverviewRange) {
    return this.api.get<AdminOverview>(
      `${AdminOverviewRoutes.overview}?range=${range}`,
    );
  }
}

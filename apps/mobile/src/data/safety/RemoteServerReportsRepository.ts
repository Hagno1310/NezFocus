import {
  ReportListResponse,
  ReportRoutes,
  ReportTargetDetail,
} from '@nezfocus/shared';
import type { ServerReportsRepository } from '../../domain/safety/ServerReportsRepository';
import { api } from '../api';

const one = (serverId: string, targetId: string) =>
  ReportRoutes.one.replace(':id', serverId).replace(':targetId', targetId);

export const remoteServerReportsRepository: ServerReportsRepository = {
  list: async (serverId, { status, messageId, after }) => {
    const params = new URLSearchParams({ status });
    if (messageId) params.set('message_id', messageId);
    if (after) params.set('after', after);
    return ReportListResponse.parse(
      await api.request(
        `${ReportRoutes.list.replace(':id', serverId)}?${params}`,
      ),
    );
  },
  get: async (serverId, targetId) =>
    ReportTargetDetail.parse(await api.request(one(serverId, targetId))),
  act: async (serverId, targetId, body) =>
    ReportTargetDetail.parse(
      await api.request(
        ReportRoutes.actions
          .replace(':id', serverId)
          .replace(':targetId', targetId),
        { method: 'POST', body },
      ),
    ),
};

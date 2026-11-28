import {
  IDEMPOTENCY_KEY_HEADER,
  ReportListResponse,
  ReportRoutes,
  ReportTargetDetail,
} from '@nezfocus/shared';
import type { ReportRepository } from '../../domain/safety/ReportRepository';
import { api } from '../api';

const one = (serverId: string, targetId: string) =>
  ReportRoutes.one.replace(':id', serverId).replace(':targetId', targetId);

export const remoteReportRepository: ReportRepository = {
  submit: async (body, key) => {
    await api.request(ReportRoutes.create, {
      method: 'POST',
      body,
      headers: { [IDEMPOTENCY_KEY_HEADER]: key },
    });
  },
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

import { IDEMPOTENCY_KEY_HEADER, ReportRoutes } from '@nezfocus/shared';
import type { ReportSubmitRepository } from '../../domain/safety/submitReport';
import { api } from '../api';

export const remoteReportSubmitRepository: ReportSubmitRepository = {
  submit: async (body, key) => {
    await api.request(ReportRoutes.create, {
      method: 'POST',
      body,
      headers: { [IDEMPOTENCY_KEY_HEADER]: key },
    });
  },
};

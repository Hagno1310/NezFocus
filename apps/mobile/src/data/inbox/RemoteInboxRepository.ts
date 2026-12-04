import { NotificationPage, NotificationRoutes } from '@nezfocus/shared';
import type { InboxRepository } from '../../domain/inbox/InboxRepository';
import { api } from '../api';

export const remoteInboxRepository: InboxRepository = {
  page: async (before) =>
    NotificationPage.parse(
      await api.request(
        before
          ? `${NotificationRoutes.list}?${new URLSearchParams({ before })}`
          : NotificationRoutes.list,
      ),
    ),
  markRead: async (body) => {
    await api.request(NotificationRoutes.read, { method: 'POST', body });
  },
};

import type {
  MarkNotificationsReadRequest,
  NotificationPage,
} from '@nezfocus/shared';

// REQ-NOTIF-05, SRS 5.3 Notify. before = next_cursor of the previous page.
export interface InboxRepository {
  page(before: string | null): Promise<NotificationPage>;
  markRead(body: MarkNotificationsReadRequest): Promise<void>;
}

import { studyNotifications } from '../../data/notifications';
import { createNotificationAsk } from '../../domain/study/notificationAsk';

const prompt = {
  needed: async () => (await studyNotifications.access()) === 'undetermined',
  answer: (allow: boolean) =>
    (allow
      ? studyNotifications.request().then(() => undefined)
      : studyNotifications.markAsked()
    ).catch(() => undefined),
};

// S-ROOM-09 for whatever starts a Focus Session (Solo or room) or enters a server (REQ-NOTIF-02).
export const notificationAsk = createNotificationAsk(prompt);
export const requestNotificationPermission = notificationAsk.request;

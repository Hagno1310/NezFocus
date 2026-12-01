import { PushChannel } from '@nezfocus/shared';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import { AppState } from 'react-native';
import callRing from '../../modules/call-ring';
import { callRepository } from '../data/calls';
import { callPushOf } from '../domain/push/callPush';

// REQ-DMVC-01 AC2, S-CALL-02 `notification`: a call while the app is in the background rings
// here (module `call-ring`) with "Từ chối" / "Nghe" (system text buttons, chốt 30/11/2026).
// Defined at module scope (index.ts) so it also runs headless.
const TASK = 'nezfocus-call-push';
export const CALL_CATEGORY = 'call';
export const CALL_ACCEPT = 'accept';
const CALL_DECLINE = 'decline';

export const callNotificationId = (callId: string) => `call-${callId}`;

export const setupCallCategory = (labels: {
  decline: string;
  accept: string;
}) =>
  Notifications.setNotificationCategoryAsync(CALL_CATEGORY, [
    {
      identifier: CALL_DECLINE,
      buttonTitle: labels.decline,
      options: { opensAppToForeground: false },
    },
    {
      identifier: CALL_ACCEPT,
      buttonTitle: labels.accept,
      options: { opensAppToForeground: true },
    },
  ]);

const dataOf = (data: Record<string, unknown>) => {
  if (typeof data.dataString !== 'string') return data;
  try {
    return JSON.parse(data.dataString) as unknown;
  } catch {
    return null;
  }
};

export const callIdOf = (n: Notifications.Notification) => {
  const id = n.request.content.data?.call_id;
  return typeof id === 'string' ? id : null;
};

TaskManager.defineTask<Notifications.NotificationTaskPayload>(
  TASK,
  async ({ data }) => {
    if (!data) return;
    if ('actionIdentifier' in data) {
      // "Từ chối" from the background (DMVC-03); "Nghe" opens the app (pushLifecycle).
      if (data.actionIdentifier !== CALL_DECLINE) return;
      const callId = callIdOf(data.notification);
      callRing?.stop();
      if (!callId) return;
      await Notifications.dismissNotificationAsync(callNotificationId(callId));
      await callRepository.decline(callId).catch(() => undefined);
      return;
    }
    const push = callPushOf(dataOf(data.data));
    if (!push) return;
    if (push.kind === 'cancel') {
      // Caller hung up, 45 s ran out, or answered on another device.
      callRing?.stop();
      await Notifications.dismissNotificationAsync(callNotificationId(push.id));
      return;
    }
    // CR-28 #49 b: the open app rings from CALL_CREATE; this push is its duplicate.
    if (AppState.currentState === 'active') return;
    callRing?.start();
    await Notifications.scheduleNotificationAsync({
      identifier: callNotificationId(push.id),
      content: {
        title: push.title,
        body: push.body || undefined,
        categoryIdentifier: CALL_CATEGORY,
        data: { call_id: push.id, has_video: push.hasVideo },
        priority: Notifications.AndroidNotificationPriority.MAX,
        // A tap on the body opens the app (S-CALL-02 if the Gateway brought the call); the
        // buttons stay until it stops ringing — call_cancel / Nghe / Từ chối dismiss it.
        autoDismiss: false,
        sticky: true,
      },
      trigger: { channelId: PushChannel.enum.calls },
    });
  },
);

void Notifications.registerTaskAsync(TASK).catch(() => undefined);

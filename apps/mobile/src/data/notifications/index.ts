import { PushChannel } from '@nezfocus/shared';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Linking } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// SRS 7.3.5 "Nhắc học tập"; its sound (DESIGN.md › Âm thanh) is res/raw from app.config.ts.
const STUDY_CHANNEL = PushChannel.enum['study-alerts'];
const OLD_STUDY_CHANNEL = 'study'; // before the sound: Android keeps a channel's first sound
const PHASE_SOUND = 'phase_alert.wav';
const ASKED_KEY = 'notifications.asked';

export type NotificationAccess = 'granted' | 'denied' | 'undetermined';

// Solo and Room Session alarms are replaced apart, so one never cancels the other's.
type AlarmGroup = 'solo' | 'room';
type Alarm = {
  at: Date;
  title: string;
  body: string;
  data: Record<string, string>;
};

let queue: Promise<void> = Promise.resolve();

// Due within this, the alarm is the phase change the update brings (phone clock a little behind).
const DUE_MS = 10_000;

// Unchanged alarms keep their place on a reschedule; the time is read back to tell the due ones.
// voice-service's VoiceForegroundService cancels the `room:` ones when the app is swiped away.
const idOf = (group: AlarmGroup, a: Alarm) =>
  `${group}:${a.at.getTime()}:${a.title}:${a.body}`;

// redo: alarms set before the exact-alarm permission stay inexact unless set again.
async function schedule(group: AlarmGroup, items: Alarm[], redo: boolean) {
  const want = new Map(items.map((a) => [idOf(group, a), a]));
  const now = Date.now();
  for (const n of await Notifications.getAllScheduledNotificationsAsync()) {
    const id = n.identifier;
    if (!id.startsWith(`${group}:`)) continue;
    if (!redo && want.delete(id)) continue;
    // Due (an inexact one comes minutes late): its change happened; only leaving / stopping cancels.
    if (items.length && Number(id.split(':')[1]) <= now + DUE_MS) continue;
    await Notifications.cancelScheduledNotificationAsync(id);
  }
  for (const [identifier, { at, title, body, data }] of want)
    await Notifications.scheduleNotificationAsync({
      identifier,
      content: { title, body, data },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: at,
        channelId: STUDY_CHANNEL,
        // ColorOS deferred plain exact alarms by up to 4 min (Realme, 02/12/2026); alarm clocks it leaves alone.
        delivery: 'alarmClock',
      },
    });
}

export const studyNotifications = {
  setupChannel: async (name: string) => {
    await Notifications.setNotificationChannelAsync(STUDY_CHANNEL, {
      name,
      importance: Notifications.AndroidImportance.HIGH,
      sound: PHASE_SOUND,
    });
    await Notifications.deleteNotificationChannelAsync(OLD_STUDY_CHANNEL);
  },

  // SRS 7.3.6 step 3: the group's alarms become `items`; queued so close updates never interleave.
  replace(group: AlarmGroup, items: Alarm[], redo = false) {
    queue = queue
      .then(() => schedule(group, items, redo))
      .catch(() => undefined);
    return queue;
  },

  // Android 13+ says "denied" before we ever asked; that is "undetermined", not notif-denied.
  async access(): Promise<NotificationAccess> {
    const { granted, canAskAgain } = await Notifications.getPermissionsAsync();
    if (granted) return 'granted';
    const asked = (await SecureStore.getItemAsync(ASKED_KEY)) === '1';
    return canAskAgain && !asked ? 'undetermined' : 'denied';
  },

  async request(): Promise<boolean> {
    await SecureStore.setItemAsync(ASKED_KEY, '1');
    return (await Notifications.requestPermissionsAsync()).granted;
  },

  // S-ROOM-09: the explanation shows once, whether the user allowed or chose "Để sau".
  markAsked: () => SecureStore.setItemAsync(ASKED_KEY, '1'),

  // Android 12+ "Báo thức và lời nhắc"; without it alarms fire a few minutes late.
  exactAlarm: async () =>
    (await Notifications.getExactAlarmPermissionsAsync()).granted,
  openExactAlarmSettings: () =>
    Notifications.requestExactAlarmPermissionsAsync().catch(() => undefined),

  // S-ME-05 "Mở cài đặt" / "Âm thanh và rung": the app's notification page (its channels);
  // the app's details page if this Android has no such page.
  openAppSettings: () =>
    Linking.sendIntent('android.settings.APP_NOTIFICATION_SETTINGS', [
      {
        key: 'android.provider.extra.APP_PACKAGE',
        value: Constants.expoConfig?.android?.package ?? 'app.nezfocus',
      },
    ]).catch(() => Linking.openSettings()),
};

import * as Notifications from 'expo-notifications';
import { callSession } from '../data/calls';
import { callNotificationId } from './callPushTask';
import { backgroundService } from '../data/voice/backgroundService';
import { gatewayClient } from '../data/gateway';
import { callStore } from '../domain/calls/callSession';
import { onGatewayEvent } from '../domain/gateway/gatewayStore';
import { i18n } from '../shared/i18n';
import callRing from '../../modules/call-ring';

// REQ-DMVC-01: CALL_* drive the call; while it is answered the foreground service keeps the
// sound with the screen locked (SRS 7.3.5, title changed for a call).
export function startCallLifecycle() {
  const stopEvents = onGatewayEvent((e) => callSession.apply(e));
  const stopStore = callStore.subscribe((s, prev) => {
    // S-CALL-02: ring while an incoming call rings here (AC1), stop on any change of that.
    const ringing = !!s.local.incoming && s.call?.status === 'ringing';
    const rang = !!prev.local.incoming && prev.call?.status === 'ringing';
    if (ringing && (!rang || s.call?.id !== prev.call?.id)) callRing?.start();
    else if (!ringing && rang) {
      callRing?.stop();
      // The background push of this call, if the app showed one (S-CALL-02 `notification`).
      void Notifications.dismissNotificationAsync(
        callNotificationId(prev.call!.id),
      ).catch(() => undefined);
    }
    const on = s.call?.status === 'active';
    const was = prev.call?.status === 'active';
    if (on && (!was || s.local.camera !== prev.local.camera)) {
      backgroundService.start({
        title: i18n.t('call.service.title'),
        text: s.peer?.name ?? '',
        channelName: i18n.t('voice.service.channel'),
        camera: s.local.camera,
      });
      gatewayClient.setKeepAlive(true);
    } else if (!on && was) {
      backgroundService.stop();
      gatewayClient.setKeepAlive(false);
    }
  });
  return () => {
    callRing?.stop();
    stopEvents();
    stopStore();
  };
}

import { callSession } from '../data/calls';
import { backgroundService } from '../data/voice/backgroundService';
import { gatewayClient } from '../data/gateway';
import { callStore } from '../domain/calls/callSession';
import { onGatewayEvent } from '../domain/gateway/gatewayStore';
import { i18n } from '../shared/i18n';

// REQ-DMVC-01: CALL_* drive the call; while it is answered the foreground service keeps the
// sound with the screen locked (SRS 7.3.5, title changed for a call).
export function startCallLifecycle() {
  const stopEvents = onGatewayEvent((e) => callSession.apply(e));
  const stopStore = callStore.subscribe((s, prev) => {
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
    stopEvents();
    stopStore();
  };
}

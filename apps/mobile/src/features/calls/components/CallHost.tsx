import {
  ChevronDown,
  MessageSquare,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  RefreshCw,
  Video,
  VideoOff,
  Volume2,
  X,
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BackHandler, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from 'zustand';
import { callLiveKit, callSession } from '../../../data/calls';
import {
  CameraPreview,
  ParticipantVideo,
  useCameraTrack,
} from '../../../data/voice/VoiceVideo';
import { showDm } from '../../../domain/dm/dmStore';
import { dmUnreadCount, unreadStore } from '../../../domain/messages/unread';
import { callStore, showCall } from '../../../domain/calls/callSession';
import { callView, type CallControl } from '../../../domain/calls/callView';
import { sessionStore } from '../../../domain/session/sessionStore';
import {
  fontFamily,
  radius,
  size,
  space,
  useTheme,
} from '../../../shared/theme';
import { IconButton } from '../../../shared/ui/Button';
import { RoomControl } from '../../../shared/ui/Focus';
import { Icon } from '../../../shared/ui/Icon';
import { Avatar, Badge } from '../../../shared/ui/People';
import { Text } from '../../../shared/ui/Text';
import { useNow } from '../../study/hooks/useSolo';
import { useStartCall } from '../hooks/useStartCall';

// S-CALL-01 frame: avatar 96 in a 104 speaking-ring (2 wide, 2 gap), my tile 96 × 128 16 under
// the top row, `ended` closes itself after 2 s.
const RING = 104;
const SELF = { width: 96, height: 128 };
const ENDED_MS = 2000;

// S-CALL-01 over everything but the system bars, no TabBar (09 › Vị trí).
export function CallHost({ onOpenDm }: { onOpenDm: () => void }) {
  const s = useStore(callStore);
  if (!s.call || !s.peer || !s.shown) return null;
  return <CallScreen onOpenDm={onOpenDm} />;
}

function CallScreen({ onOpenDm }: { onOpenDm: () => void }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { call, peer, local, mic, speaker, speaking } = useStore(callStore);
  const me = useStore(sessionStore, (x) => x.user?.id ?? '');
  // Same number as the DMRow (09 › Badge).
  const unread = useStore(unreadStore, (x) =>
    call ? dmUnreadCount(x[call.channel_id]) : 0,
  );
  const now = useNow(1000);
  const starter = useStartCall();
  const room = { source: callLiveKit, link: local.link };
  const peerVideo = !!useCameraTrack(peer!.id, room);
  // peer-camera-off: only after their camera was on in this call.
  const [peerHadVideo, setPeerHadVideo] = useState(false);
  if (peerVideo && !peerHadVideo) setPeerHadVideo(true);
  const v = callView(call!, local, now);

  const close = () => callSession.close();
  // 💬: minimize (or close an end screen) and open this call's DM (CR-25 #8).
  const toDm = () => {
    if (v.controls.includes('callBack') || v.autoClose) close();
    else showCall(false);
    showDm(call!.channel_id);
    onOpenDm();
  };
  const minimize = () => showCall(false);

  useEffect(() => {
    if (!v.autoClose) return;
    const id = setTimeout(close, v.state === 'closed' ? 0 : ENDED_MS);
    return () => clearTimeout(id);
  }, [v.autoClose, v.state]);

  // Back = ⌄ while calling; on an end screen it closes it.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (v.top.minimize) minimize();
      else close();
      return true;
    });
    return () => sub.remove();
  }, [v.top.minimize]);

  if (v.state === 'closed') return null;
  const fullVideo =
    peerVideo && (v.state === 'in-call' || v.state === 'reconnecting');
  const statusText = v.status.text
    ? t(`call.${v.status.text}` as 'call.calling', {
        name: peer!.name,
        clock: v.status.clock,
      })
    : v.status.clock;

  const control = (c: CallControl) => {
    switch (c) {
      case 'mic':
        return (
          <RoomControl
            key={c}
            icon={mic ? Mic : MicOff}
            label={t('call.mic')}
            state={mic ? 'on' : 'off'}
            onPress={() => void callSession.setMic(!mic)}
          />
        );
      case 'speaker':
        return (
          <RoomControl
            key={c}
            icon={Volume2}
            label={t('call.speaker')}
            state={speaker ? 'on' : 'off'}
            onPress={() => void callSession.setSpeaker(!speaker)}
          />
        );
      case 'camera':
        return (
          <RoomControl
            key={c}
            icon={local.camera ? Video : VideoOff}
            label={t('call.camera')}
            state={local.camera ? 'on' : 'off'}
            onPress={() => void callSession.setCamera(!local.camera)}
          />
        );
      case 'flip':
        return (
          <RoomControl
            key={c}
            icon={RefreshCw}
            label={t('call.flip')}
            onPress={() => void callSession.flipCamera()}
          />
        );
      case 'cancel':
      case 'end':
        return (
          <RoomControl
            key={c}
            icon={PhoneOff}
            tone="danger"
            label={t(c === 'end' ? 'call.end' : 'call.cancel')}
            onPress={() => void callSession.end()}
          />
        );
      case 'close':
        return (
          <RoomControl
            key={c}
            icon={X}
            label={t('call.close')}
            onPress={close}
          />
        );
      case 'callBack':
        return (
          <RoomControl
            key={c}
            icon={call!.has_video ? Video : Phone}
            tone="success"
            label={t('call.callBack')}
            onPress={() => {
              const again = {
                channel: call!.channel_id,
                peer: peer!,
                video: call!.has_video,
              };
              close();
              void starter.call(again.channel, again.peer, again.video);
            }}
          />
        );
    }
  };

  const topRow = (
    <View style={[styles.top, { marginTop: insets.top }]}>
      {v.top.minimize ? (
        <IconButton
          icon={ChevronDown}
          label={t('call.minimize')}
          onPress={minimize}
        />
      ) : (
        <View style={styles.touch} />
      )}
      {fullVideo && (
        <View style={styles.topInfo}>
          <Text variant="headline" numberOfLines={1}>
            {peer!.name}
          </Text>
          <Text variant="numeric-inline" color="text-secondary">
            {statusText}
          </Text>
        </View>
      )}
      {v.top.chat && (
        <View>
          <IconButton
            icon={MessageSquare}
            label={t('call.chat')}
            onPress={toDm}
          />
          {unread > 0 && (
            <View style={styles.badge} pointerEvents="none">
              <Badge count={unread} />
            </View>
          )}
        </View>
      )}
    </View>
  );

  return (
    <View
      style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg }]}
      accessibilityViewIsModal
    >
      {/* calling-video: my camera behind, 30% (frame). */}
      {v.state === 'calling-video' && local.camera && (
        <View style={[StyleSheet.absoluteFill, styles.dim]}>
          <CameraPreview style={StyleSheet.absoluteFill} />
        </View>
      )}
      {fullVideo && <ParticipantVideo userId={peer!.id} call={room} />}
      {fullVideo && (
        <View
          style={[
            styles.scrimTop,
            { height: insets.top + size.header, backgroundColor: colors.scrim },
          ]}
        />
      )}
      {v.top.chat || v.top.minimize ? (
        topRow
      ) : (
        <View style={{ height: insets.top + size.header }} />
      )}
      <View style={styles.center}>
        {!fullVideo && (
          <>
            <View
              style={[
                styles.ring,
                speaking &&
                  v.state === 'in-call' && {
                    borderColor: colors['text-primary'],
                  },
              ]}
            >
              <Avatar name={peer!.name} uri={peer!.avatar} size={96} />
            </View>
            <Text variant="title-1" numberOfLines={2} style={styles.text}>
              {peer!.name}
            </Text>
            <Text
              variant={v.status.text ? 'body' : 'headline'}
              weight="500"
              color="text-secondary"
              style={[styles.text, !v.status.text && styles.clock]}
            >
              {statusText}
            </Text>
            {/* peer-camera-off (chốt 30/11/2026). */}
            {peerHadVideo && !peerVideo && v.state === 'in-call' && (
              <View style={styles.line}>
                <Icon as={VideoOff} size="sm" color="text-secondary" />
                <Text variant="label" color="text-secondary">
                  {t('call.peerCameraOff', { name: peer!.name })}
                </Text>
              </View>
            )}
          </>
        )}
      </View>
      {/* camera-on / in-call-video: my tile under the top row, never over 💬. */}
      {local.camera && v.state !== 'calling-video' && v.top.minimize && (
        <View
          style={[
            styles.self,
            {
              top: insets.top + size.header + space[3],
              borderColor: colors.border,
              backgroundColor: colors['surface-2'],
            },
          ]}
        >
          <ParticipantVideo userId={me} mirror call={room} />
        </View>
      )}
      {v.controls.length > 0 && (
        <View
          style={[
            styles.controls,
            { paddingBottom: space[4] + insets.bottom },
            fullVideo && { backgroundColor: colors.scrim },
            v.controls.length === 2 && styles.two,
          ]}
        >
          {v.controls.map(control)}
        </View>
      )}
      {starter.sheet(peer!.name)}
    </View>
  );
}

const styles = StyleSheet.create({
  top: {
    height: size.header,
    paddingHorizontal: space[1],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[1],
  },
  touch: { width: size.touch },
  topInfo: { flex: 1 },
  badge: { position: 'absolute', left: 26, top: 6 },
  center: {
    flex: 1,
    alignItems: 'center',
    gap: 12,
    paddingTop: 72,
    paddingHorizontal: space[4],
  },
  ring: {
    width: RING,
    height: RING,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { textAlign: 'center' },
  // Frame: the clock is headline 500 in Unbounded, tabular (09 › Thời gian).
  clock: { fontFamily: fontFamily.numeric, fontVariant: ['tabular-nums'] },
  line: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  self: {
    position: 'absolute',
    right: space[3],
    ...SELF,
    borderRadius: radius.button,
    borderWidth: 1,
    overflow: 'hidden',
  },
  dim: { opacity: 0.3 },
  scrimTop: { position: 'absolute', top: 0, left: 0, right: 0 },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: space[3],
    paddingHorizontal: space[2],
  },
  two: { justifyContent: 'space-evenly' },
});

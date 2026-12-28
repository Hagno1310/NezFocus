import {
  ChevronDown,
  MessageSquare,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Video,
  VideoOff,
  Volume2,
  VolumeOff,
  X,
} from 'lucide-react-native';
import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BackHandler,
  Keyboard,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from 'zustand';
import { callLiveKit, callSession } from '../../../data/calls';
import { cameraPermission } from '../../../data/voice/cameraPermission';
import {
  CameraPreview,
  ParticipantVideo,
  useCameraTrack,
} from '../../../data/voice/VoiceVideo';
import { showDm } from '../../../domain/dm/dmStore';
import { dmUnreadCount, unreadStore } from '../../../domain/messages/unread';
import { callStore, showCall } from '../../../domain/calls/callSession';
import { callView, type CallControl } from '../../../domain/calls/callView';
import { nextCorner, type Corner } from '../../../domain/calls/floatingTile';
import { sessionStore } from '../../../domain/session/sessionStore';
import {
  fontFamily,
  motion,
  radius,
  size,
  space,
  useTheme,
} from '../../../shared/theme';
import { Button, IconButton } from '../../../shared/ui/Button';
import { BottomSheet } from '../../../shared/ui/Overlay';
import { RoomControl } from '../../../shared/ui/Focus';
import { FlipCameraButton } from '../../../shared/ui/FlipCameraButton';
import { Icon } from '../../../shared/ui/Icon';
import { Avatar, Badge } from '../../../shared/ui/People';
import { useSpeakingRing } from '../../../shared/ui/Room';
import { Text } from '../../../shared/ui/Text';
import { useNow } from '../../study/hooks/useSolo';
import { useCornerDrag } from '../hooks/useCornerDrag';
import { useInRoom, useRoomLeave } from '../hooks/useRoomLeave';
import { useStartCall } from '../hooks/useStartCall';

// S-CALL-01 frame: avatar 96 in a 104 speaking-ring (2 wide, 2 gap), my tile 96 × 128 16 under
// the top row, `ended` closes itself after 2 s.
const RING = 104;
const SELF = { width: 96, height: 128 };
const ENDED_MS = 2000;
// Between the 48 touch area of Đổi camera and its disc.
const FLIP_INSET = (size.touch - size.tileButton) / 2;
const HALO = 12; // S-CALL-02 › foreground: a soft `border` halo 12 wide at 60%

// camera-on / in-call-video: the small tile can be dragged between the top row and the buttons
// (spec 09 › in-call-video "kéo được"); "Đổi góc" is the accessibility action for it (as `tile-menu`).
function SelfTile({
  top,
  bottom,
  corner,
  onCorner,
  overVideo,
  children,
}: {
  top: number;
  bottom: number;
  // Over their video it is square: a video on top of a video cannot be clipped (chốt 01/12/2026).
  overVideo: boolean;
  corner: Corner;
  onCorner: (c: Corner) => void;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();
  const { pan, placed } = useCornerDrag({
    tile: SELF,
    bounds: { width, edge: space[3], top, bottom },
    area: { width, height },
    corner,
    onCorner,
  });
  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        style={[
          styles.self,
          overVideo
            ? styles.selfOverVideo
            : {
                borderColor: colors.border,
                backgroundColor: colors['surface-2'],
              },
          placed,
        ]}
      >
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

// S-CALL-01 over everything but the system bars, no TabBar (09 › Vị trí).
export function CallHost({ onOpenDm }: { onOpenDm: () => void }) {
  const s = useStore(callStore);
  if (!s.call || !s.peer || !s.shown) return null;
  return <CallScreen key={s.call.id} onOpenDm={onOpenDm} />;
}

function CallScreen({ onOpenDm }: { onOpenDm: () => void }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  // The screen covers the app but not the keyboard: a call may come in while typing.
  useEffect(() => Keyboard.dismiss(), []);
  const { call, peer, local, mic, speaker, speaking } = useStore(callStore);
  const me = useStore(sessionStore, (x) => x.user?.id ?? '');
  // Same number as the DMRow (09 › Badge).
  const unread = useStore(unreadStore, (x) =>
    call ? dmUnreadCount(x[call.channel_id]) : 0,
  );
  const speakingStyle = useSpeakingRing(speaking && call?.status === 'active');
  const now = useNow(1000);
  const starter = useStartCall();
  const inRoom = useInRoom();
  const room = { source: callLiveKit, link: local.link };
  const peerVideo = !!useCameraTrack(peer!.id, room);
  // peer-camera-off: only after their camera was on in this call.
  const [peerHadVideo, setPeerHadVideo] = useState(false);
  if (peerVideo && !peerHadVideo) setPeerHadVideo(true);
  // in-call-video-swapped (spec 09, chốt 01/12/2026): tapping the small tile swaps the two cameras.
  const [swapped, setSwapped] = useState(false);
  // in-call-video: tapping the video hides / shows the top strip and the buttons (spec 09).
  const [controlsShown, setControlsShown] = useState(true);
  const [tileCorner, setTileCorner] = useState<Corner>('top-right');
  // Where my tile may go: above the buttons, as tall as they were last laid out.
  const [controlsHeight, setControlsHeight] = useState(0);
  // Their camera off: back to the usual layout (spec 09 › in-call-video-swapped). Not on a blip:
  // restarting my camera (Đổi camera) briefly reads as their track gone.
  useEffect(() => {
    if (peerVideo) return;
    const id = setTimeout(() => {
      setSwapped(false);
      setControlsShown(true);
    }, motion.long);
    return () => clearTimeout(id);
  }, [peerVideo]);
  const v = callView(call!, local, now);
  const ringing = v.state === 'incoming' || v.state === 'incoming-video';
  const cameraAllowed = useCameraAllowed(v.state === 'incoming-video');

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
      if (ringing) return true; // S-CALL-02: Từ chối / Nghe only
      if (v.top.minimize) minimize();
      else close();
      return true;
    });
    return () => sub.remove();
  }, [v.top.minimize, ringing]);

  if (v.state === 'closed') return null;
  // In a room: S-ROOM-EDGE `incoming-call` sheet over the room, not the full screen (09 `in-room`).
  if (ringing && inRoom)
    return (
      <InRoomRinging
        name={peer!.name}
        avatar={peer!.avatar}
        onDecline={() => void callSession.decline()}
        onAnswer={() => void starter.answer(call!.has_video)}
        sheet={starter.sheet(peer!.name)}
      />
    );
  const fullVideo =
    peerVideo && (v.state === 'in-call' || v.state === 'reconnecting');
  const mineBig = swapped && fullVideo && local.camera;
  // `reconnecting` keeps its status line and buttons (spec 09: "nút vẫn bấm được").
  const hidden = fullVideo && !controlsShown && v.state !== 'reconnecting';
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
            icon={speaker ? Volume2 : VolumeOff}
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
            onPress={() => {
              if (local.camera) setSwapped(false); // my camera off: back to the usual layout
              void callSession.setCamera(!local.camera);
            }}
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
      case 'decline':
        return (
          <RoomControl
            key={c}
            main
            icon={PhoneOff}
            tone="danger"
            label={t('call.decline')}
            onPress={() => void callSession.decline()}
          />
        );
      case 'accept':
        return (
          <RoomControl
            key={c}
            main
            icon={call!.has_video ? Video : Phone}
            tone="success"
            label={t('call.accept')}
            onPress={() => void starter.answer(call!.has_video)}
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

  const flip = (
    <FlipCameraButton onPress={() => void callSession.flipCamera()} />
  );

  return (
    <View
      style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg }]}
      accessibilityViewIsModal
    >
      {/* calling-video / S-CALL-02 `video`: my camera behind, 30% (frame). */}
      {(v.state === 'calling-video' ||
        (v.state === 'incoming-video' && cameraAllowed)) &&
        local.camera && (
          <View style={[StyleSheet.absoluteFill, styles.dim]}>
            <CameraPreview style={StyleSheet.absoluteFill} />
          </View>
        )}
      {fullVideo && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('call.toggleControls')}
          onPress={() => setControlsShown(!controlsShown)}
          style={StyleSheet.absoluteFill}
        >
          <ParticipantVideo
            userId={mineBig ? me : peer!.id}
            mirror={mineBig}
            call={room}
          />
        </Pressable>
      )}
      {fullVideo && !hidden && (
        <View
          style={[
            styles.scrimTop,
            { height: insets.top + size.header, backgroundColor: colors.scrim },
          ]}
        />
      )}
      {!hidden && (v.top.chat || v.top.minimize) ? (
        topRow
      ) : (
        <View style={{ height: insets.top + size.header }} />
      )}
      <View style={styles.center} pointerEvents={fullVideo ? 'none' : 'auto'}>
        {!fullVideo && (
          <>
            <View style={styles.ring}>
              <Animated.View
                pointerEvents="none"
                style={[
                  StyleSheet.absoluteFill,
                  styles.speaking,
                  { borderColor: colors['text-primary'] },
                  speakingStyle,
                ]}
              />
              {ringing && <RingHalo />}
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
        <SelfTile
          top={insets.top + size.header + space[3]}
          bottom={height - (controlsHeight || insets.bottom) - space[3]}
          corner={tileCorner}
          onCorner={setTileCorner}
          overVideo={fullVideo}
        >
          <Pressable
            accessibilityRole={fullVideo ? 'button' : undefined}
            accessibilityLabel={fullVideo ? t('call.swap') : undefined}
            accessibilityActions={[{ name: 'move', label: t('call.tileMove') }]}
            onAccessibilityAction={() => setTileCorner(nextCorner(tileCorner))}
            disabled={!fullVideo}
            onPress={() => setSwapped(!mineBig)}
            style={StyleSheet.absoluteFill}
          >
            <ParticipantVideo
              key={fullVideo ? 'over' : 'alone'} // zOrder only applies when the surface is attached
              userId={mineBig ? peer!.id : me}
              mirror={!mineBig}
              zOrder={fullVideo ? 1 : 0}
              call={room}
            />
          </Pressable>
          {!mineBig && !hidden && <View style={styles.flipOnTile}>{flip}</View>}
        </SelfTile>
      )}
      {/* calling-video / swapped: my camera is the background. The disc lines up with the top of
          the tile; on the right when the tile was dragged to the top-left. */}
      {local.camera && !hidden && (v.state === 'calling-video' || mineBig) && (
        <View
          style={[
            styles.flipAlone,
            mineBig && tileCorner === 'top-left'
              ? { right: space[2] }
              : { left: space[2] },
            { top: insets.top + size.header + space[3] - FLIP_INSET },
          ]}
        >
          {flip}
        </View>
      )}
      {v.controls.length > 0 && !hidden && (
        <View
          onLayout={(e) => setControlsHeight(e.nativeEvent.layout.height)}
          style={[
            styles.controls,
            { paddingBottom: space[4] + insets.bottom },
            fullVideo && { backgroundColor: colors.scrim },
            v.controls.length === 2 && styles.two,
            ringing && styles.answer,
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  speaking: {
    borderRadius: radius.full,
    borderWidth: 2,
  },
  text: { textAlign: 'center' },
  // Frame: the clock is headline 500 in Unbounded, tabular (09 › Thời gian).
  clock: { fontFamily: fontFamily.numeric, fontVariant: ['tabular-nums'] },
  line: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  // Disc 4 from the tile's corner; the tile clips the 4 of the touch area that hangs outside.
  // The disc space[1] in from the tile's corner: the 48 touch hangs out by FLIP_INSET - space[1].
  flipOnTile: {
    position: 'absolute',
    left: space[1] - FLIP_INSET,
    top: space[1] - FLIP_INSET,
  },
  flipAlone: { position: 'absolute' },
  self: {
    position: 'absolute',
    left: 0,
    top: 0,
    ...SELF,
    borderRadius: radius.button,
    borderWidth: 1,
    overflow: 'hidden',
  },
  selfOverVideo: { borderRadius: 0, borderWidth: 0 },
  dim: { opacity: 0.3 },
  scrimTop: { position: 'absolute', top: 0, left: 0, right: 0 },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: space[3],
    paddingHorizontal: space[2],
  },
  two: { justifyContent: 'space-evenly' },
  inRoom: { alignItems: 'center', gap: space[2] },
  inRoomButtons: {
    flexDirection: 'row',
    gap: space[2],
    alignSelf: 'stretch',
    marginTop: space[2],
  },
  flex: { flex: 1 },
  // S-CALL-02: Từ chối left, Nghe right, in the thumb zone.
  answer: { justifyContent: 'space-between', paddingHorizontal: 48 },
  halo: {
    position: 'absolute',
    width: 96 + 2 * HALO,
    height: 96 + 2 * HALO,
    borderRadius: radius.full,
    borderWidth: HALO,
  },
});

// S-CALL-02: the halo breathes with the ring (`medium` each way); Reduce motion holds it full.
function RingHalo() {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const o = useSharedValue(0.6);
  useEffect(() => {
    if (reduced) return;
    o.set(
      withRepeat(
        withTiming(0.2, {
          duration: motion.medium,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        true,
      ),
    );
  }, [reduced, o]);
  const style = useAnimatedStyle(() => ({ opacity: o.value }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.halo, { borderColor: colors.border }, style]}
    />
  );
}

// The blurred own camera of S-CALL-02 `video` only when the permission is already there.
function useCameraAllowed(want: boolean) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (!want) return;
    void cameraPermission
      .check()
      .then((p) => setOk(p.granted))
      .catch(() => undefined);
  }, [want]);
  return ok;
}

// S-ROOM-EDGE `incoming-call` over the room; reads the room only while it rings.
function InRoomRinging({
  name,
  avatar,
  onDecline,
  onAnswer,
  sheet,
}: {
  name: string;
  avatar: string | null | undefined;
  onDecline: () => void;
  onAnswer: () => void;
  sheet: ReactNode;
}) {
  const { t } = useTranslation();
  const room = useRoomLeave();
  if (!room) return null;
  return (
    <>
      <BottomSheet visible onDismiss={() => undefined}>
        <View style={styles.inRoom}>
          <Avatar name={name} uri={avatar} size={56} />
          <Text variant="title-2" style={styles.text} numberOfLines={2}>
            {t('call.leave.calling', { name: name })}
          </Text>
          <Text variant="body" color="text-secondary" style={styles.text}>
            {[
              t('call.leave.answerLine', { room: room.room }),
              ...room.parts,
            ].join(' · ')}
          </Text>
          <View style={styles.inRoomButtons}>
            <Button
              variant="danger"
              label={t('call.decline')}
              style={styles.flex}
              onPress={onDecline}
            />
            <Button
              label={t('call.leave.answer')}
              style={styles.flex}
              onPress={onAnswer}
            />
          </View>
        </View>
      </BottomSheet>
      {sheet}
    </>
  );
}

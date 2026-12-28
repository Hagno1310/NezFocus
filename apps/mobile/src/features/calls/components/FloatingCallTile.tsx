import { EyeOff, Move } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from 'zustand';
import { callLiveKit } from '../../../data/calls';
import { tileCorner } from '../../../data/calls/tileCorner';
import {
  ParticipantVideo,
  useCameraTrack,
} from '../../../data/voice/VoiceVideo';
import {
  hideTile,
  showCall,
  showTile,
} from '../../../domain/calls/callSession';
import { nextCorner, type Corner } from '../../../domain/calls/floatingTile';
import { dmView } from '../../../domain/dm/dmStore';
import { radius, size, space, useTheme } from '../../../shared/theme';
import { ActionSheet } from '../../../shared/ui/Overlay';
import { Avatar } from '../../../shared/ui/People';
import { useSpeakingRing } from '../../../shared/ui/Room';
import { Text } from '../../../shared/ui/Text';
import { useCornerDrag } from '../hooks/useCornerDrag';
import { useLiveCall } from '../hooks/useLiveCall';

// C-07 `floating`: 108 × 144, 16 from the edges.
const TILE = { width: 108, height: 144 };
const EDGE = space[3];
// ponytail: khi một góc dưới che Composer / bàn phím trên máy thật: đo chúng thay vì một mức
// đáy chung (TabBar + MiniPlayer + Composer).
const COMPOSER = 56;

// S-CALL-01 `minimized-video` / `tile-menu`: their camera while the call is minimized.
export function FloatingCallTile() {
  const live = useLiveCall();
  const active = live?.call.status === 'active';
  if (!live || !active) return null;
  return <Tile live={live} />;
}

function Tile({ live }: { live: NonNullable<ReturnType<typeof useLiveCall>> }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const speakingStyle = useSpeakingRing(live.speaking);
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const room = { source: callLiveKit, link: live.local.link };
  const video = !!useCameraTrack(live.peer.id, room);
  const [corner, setCorner] = useState<Corner | null>(null);
  const [menu, setMenu] = useState(false);
  const openDm = useStore(dmView, (s) => s.open);

  // Shown once their camera is on while minimized; stays until the call ends (spec 09).
  useEffect(() => {
    if (video) showTile();
  }, [video]);
  useEffect(() => {
    void tileCorner.load().then(setCorner);
  }, []);

  const top = insets.top + size.header + EDGE;
  // The call's own DM has its `call-active` strip, not MiniPlayer · call.
  const mini = openDm === live.call.channel_id ? 0 : size.miniPlayer;
  const bottom = height - insets.bottom - size.tabBar - mini - COMPOSER - EDGE;
  const move = (c: Corner) => {
    setCorner(c);
    tileCorner.save(c);
  };
  const { pan, placed } = useCornerDrag({
    tile: TILE,
    bounds: { width, edge: EDGE, top, bottom },
    area: { width, height },
    corner,
    onCorner: move,
  });

  if (live.tile !== 'shown' || !corner) return null;
  const next = () => move(nextCorner(corner));
  return (
    <>
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.tile, placed]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('call.tileOpen', { name: live.peer.name })}
            accessibilityActions={[
              { name: 'move', label: t('call.tileMove') },
              { name: 'hide', label: t('call.tileHide') },
            ]}
            onAccessibilityAction={(e) =>
              e.nativeEvent.actionName === 'move' ? next() : hideTile()
            }
            onPress={() => showCall(true)}
            onLongPress={() => setMenu(true)}
            style={[
              styles.fill,
              {
                backgroundColor: colors['surface-2'],
                borderColor: colors.border,
              },
            ]}
          >
            {video ? (
              <ParticipantVideo userId={live.peer.id} call={room} />
            ) : (
              <View style={styles.avatar}>
                <Avatar
                  name={live.peer.name}
                  uri={live.peer.avatar}
                  size={56}
                />
              </View>
            )}
            <View style={[styles.name, { backgroundColor: colors.scrim }]}>
              <Text variant="label" numberOfLines={1}>
                {live.peer.name}
              </Text>
            </View>
          </Pressable>
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              styles.speaking,
              { borderColor: colors['text-primary'] },
              speakingStyle,
            ]}
          />
        </Animated.View>
      </GestureDetector>
      <ActionSheet
        visible={menu}
        title={live.peer.name}
        onDismiss={() => setMenu(false)}
        groups={[
          {
            items: [
              {
                label: t('call.tileMove'),
                icon: Move,
                onPress: () => {
                  setMenu(false);
                  next();
                },
              },
              {
                label: t('call.tileHide'),
                icon: EyeOff,
                onPress: () => {
                  setMenu(false);
                  hideTile();
                },
              },
            ],
          },
        ]}
      />
    </>
  );
}

const styles = StyleSheet.create({
  tile: { position: 'absolute', left: 0, top: 0, ...TILE },
  fill: {
    flex: 1,
    borderRadius: radius.button,
    borderWidth: 1,
    overflow: 'hidden',
  },
  speaking: {
    borderRadius: radius.button,
    borderWidth: 2,
  },
  avatar: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  name: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: space[2],
    paddingVertical: space[1],
  },
});

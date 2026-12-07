import {
  createDrawerNavigator,
  getDrawerStatusFromState,
  type DrawerContentComponentProps,
  type DrawerNavigationProp,
} from '@react-navigation/drawer';
import { useNavigation, type ParamListBase } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import type {
  LegacyPanGesture,
  PanGesture,
} from 'react-native-gesture-handler';
import { useTranslation } from 'react-i18next';
import { useStore } from 'zustand';
import { homeStore, openChannel } from '../../domain/servers/homeStore';
import { chatCover } from '../../features/chat/hooks/useReadTracking';
import { ChannelScreen } from '../../features/chat/screens/ChannelScreen';
import { SkeletonRows } from '../../features/chat/components/ChatView';
import { ConnectionBanner } from '../../features/gateway/components/ConnectionBanner';
import { ChannelHeader } from '../../shared/ui/Chat';
import { dmView } from '../../domain/dm/dmStore';
import { DmScreen } from '../../features/dm/screens/DmScreen';
import { voiceView } from '../../domain/voice/voiceView';
import { RoomChatScreen } from '../../features/voice/screens/RoomChatScreen';
import { VoiceRoomScreen } from '../../features/voice/screens/VoiceRoomScreen';
import {
  LeftDrawer,
  type LeftDrawerActions,
} from '../../features/servers/screens/LeftDrawer';
import { useTheme } from '../../shared/theme';
import { swipeGuard } from '../../shared/ui/swipeGuard';
import { RightDrawer } from '../../features/servers/screens/RightDrawer';
import { drawerGesture, type DrawerSide } from './drawerGesture';

type LeftParamList = { RightDrawerHost: undefined };
type RightParamList = { Channel: undefined };

const PEEK = 56;

const Left = createDrawerNavigator<LeftParamList>();
const Right = createDrawerNavigator<RightParamList>();

type DrawerOpenState = { leftOpen: boolean; rightOpen: boolean };

function drawerOptions(
  side: DrawerSide,
  open: DrawerOpenState,
  width: number,
  held: boolean,
) {
  const { swipeEnabled, failOffsetX } = drawerGesture(side, open);
  return {
    headerShown: false,
    drawerPosition: side,
    // SRS 3.1: swipe from anywhere in the content; Android keeps the edge strip for system Back itself.
    swipeEdgeWidth: width,
    swipeEnabled: swipeEnabled && !held,
    // Gotcha: drawer types say RNGH 3 `PanGesture`, but it builds a legacy Gesture.Pan() at runtime.
    configureGestureHandler: ((g: LegacyPanGesture) =>
      g.failOffsetX(failOffsetX)) as unknown as (g: PanGesture) => PanGesture,
  };
}

const openFrom = (e: { data: { state: unknown } }) =>
  getDrawerStatusFromState(
    e.data.state as Parameters<typeof getDrawerStatusFromState>[0],
  ) === 'open';

// S-HOME-01; before READY opens a channel the drawers still open from the placeholder.
function ChannelHost() {
  const { t } = useTranslation();
  const navigation = useNavigation<DrawerNavigationProp<ParamListBase>>();
  const leftDrawer = navigation.getParent<DrawerNavigationProp<ParamListBase>>(
    'LeftDrawer' as never,
  );
  const open = useStore(homeStore, (s) => s.open);
  const dm = useStore(dmView, (s) => s.open);
  const voice = useStore(voiceView, (s) => s.open);
  const roomChat = useStore(voiceView, (s) => s.chat);
  const openLeft = () => leftDrawer?.openDrawer();
  const openRight = () => navigation.openDrawer();
  // S-HOME-08 over the room screen (DEC-35), a Home root like it.
  if (voice && roomChat)
    return <RoomChatScreen {...voice} onOpenRight={openRight} />;
  // S-ROOM-01 is a Home root too, over the channel it was opened from.
  if (voice)
    return (
      <VoiceRoomScreen
        {...voice}
        onOpenLeft={openLeft}
        onOpenRight={openRight}
      />
    );
  // S-DM-02 is a Home root like a channel (CR-15): Back leaves the app, ≡ opens S-DM-01.
  if (dm) return <DmScreen channelId={dm} onOpenLeft={openLeft} />;
  if (open)
    return (
      <ChannelScreen
        channelId={open.channelId}
        serverId={open.serverId}
        onOpenLeft={openLeft}
        onOpenRight={openRight}
      />
    );
  // S-HOME-01 `loading` until READY opens a channel: same header and Skeleton rows, ≡ still works.
  return (
    <View style={styles.flex}>
      <ChannelHeader title={t('screens.channel')} onMenu={openLeft} />
      <ConnectionBanner />
      <SkeletonRows count={6} />
    </View>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });

// S-HOME-02 in the drawer: opening a text channel closes the drawer onto it.
function LeftDrawerContent({
  navigation,
  actions,
}: DrawerContentComponentProps & {
  actions: Omit<LeftDrawerActions, 'onOpenChannel'>;
}) {
  useEffect(
    () =>
      homeStore.subscribe((s, prev) => {
        if (s.open !== prev.open) navigation.closeDrawer();
      }),
    [navigation],
  );
  useEffect(
    () =>
      dmView.subscribe((s, prev) => {
        if (s.open && s.open !== prev.open) navigation.closeDrawer();
      }),
    [navigation],
  );
  useEffect(
    () =>
      voiceView.subscribe((s, prev) => {
        if (s.open && s.open !== prev.open) navigation.closeDrawer();
      }),
    [navigation],
  );
  return (
    <LeftDrawer
      actions={{
        ...actions,
        onOpenChannel: (c) =>
          openChannel({ serverId: c.server_id, channelId: c.id }),
      }}
    />
  );
}

// Home tab: left drawer (server rail + channels) wraps right drawer (members / tasks / pins).
export function HomeDrawers({
  actions,
}: {
  actions: Omit<LeftDrawerActions, 'onOpenChannel'>;
}) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const held = useStore(swipeGuard, (s) => s.held);
  // Spec 02 › Drawer: 334 on a 390 frame (304 on 360): the channel shows a 56 strip.
  const drawerStyle = {
    width: width - PEEK,
    backgroundColor: 'transparent',
  };
  const [open, setOpen] = useState<DrawerOpenState>({
    leftOpen: false,
    rightOpen: false,
  });
  // NOTIF-01: a drawer over the chat stops it from marking messages read.
  useEffect(() => {
    chatCover.setState({ covered: open.leftOpen || open.rightOpen });
  }, [open]);

  return (
    <Left.Navigator
      id="LeftDrawer"
      screenOptions={{
        ...drawerOptions('left', open, width, held),
        drawerStyle,
        overlayColor: colors.scrim,
      }}
      screenListeners={{
        state: (e) => setOpen((o) => ({ ...o, leftOpen: openFrom(e) })),
      }}
      drawerContent={(props) => (
        <LeftDrawerContent {...props} actions={actions} />
      )}
    >
      <Left.Screen name="RightDrawerHost">
        {() => (
          <Right.Navigator
            id="RightDrawer"
            screenOptions={{
              ...drawerOptions('right', open, width, held),
              drawerStyle: { width: width - PEEK },
              overlayColor: colors.scrim,
            }}
            screenListeners={{
              state: (e) => setOpen((o) => ({ ...o, rightOpen: openFrom(e) })),
            }}
            drawerContent={(props) => (
              <RightDrawer
                open={open.rightOpen}
                onClose={() => props.navigation.closeDrawer()}
              />
            )}
          >
            <Right.Screen name="Channel" component={ChannelHost} />
          </Right.Navigator>
        )}
      </Left.Screen>
    </Left.Navigator>
  );
}

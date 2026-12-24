import { Hash, Mic, MicOff, UserPlus } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from 'zustand';
import {
  Permission,
  hasPermission,
  type ServerMember,
  type VoiceRoomMember,
} from '@nezfocus/shared';
import { gatewayStore } from '../../../domain/gateway/gatewayStore';
import { openInviteSheet } from '../../../domain/invites/inviteSheetStore';
import { presenceStore } from '../../../domain/presence/presence';
import { homeStore } from '../../../domain/servers/homeStore';
import { drawerGroups } from '../../../domain/servers/members';
import { sessionStore } from '../../../domain/session/sessionStore';
import { seatsIn } from '../../../domain/voice/voiceRooms';
import { voiceStore } from '../../../domain/voice/voiceSession';
import { voiceView } from '../../../domain/voice/voiceView';
import type { IconComponent } from '../../../shared/ui/Icon';
import { channelIcon } from '../components/ChannelRow';
import { useChatClock } from '../../chat/hooks/useChatClock';
import { radius, size, space, useTheme } from '../../../shared/theme';
import { Button } from '../../../shared/ui/Button';
import { LoadError, Skeleton, SystemBanner } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { SectionLabel } from '../../../shared/ui/SectionLabel';
import { SegmentedControl } from '../../../shared/ui/SegmentedControl';
import { Text } from '../../../shared/ui/Text';
import { MemberItem } from '../components/MemberItem';
import { useMembers } from '../hooks/useMembers';
import { useServerAccess } from '../hooks/useServerAccess';
import { openMemberProfile } from '../../../domain/friends/profileSheet';
import { requestJump } from '../../../domain/messages/jumps';
import { PinnedList } from '../../chat/components/PinnedList';
import { useChannelAbilities } from '../../chat/hooks/useCanSend';
import { usePins } from '../../chat/hooks/usePins';
import { TaskBoard } from '../../tasks/components/TaskBoard';

type Tab = 'members' | 'tasks' | 'pins';

// The segment picked, per channel, for this run of the app (spec 02 S-HOME-03).
const tabs = new Map<string, Tab>();

// Spec 03 › Tương tác: the "+N" chip on the room's ring opens the drawer at Thành viên.
export const showMembersTab = (channelId: string) =>
  void tabs.set(channelId, 'members');

// S-HOME-08 `members-drawer` (Chốt khi làm code #7): the first rows of TRONG PHÒNG, then "+N người".
const IN_ROOM_ROWS = 6;

// S-HOME-03 drawer phải: `members`, `loading`, `offline`, mục Việc (TaskBoard); Edge case `alone-in-server`. A room
// on screen (S-ROOM-01/02 or its chat S-HOME-08): the voice channel's variant.
export function RightDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { colors } = useTheme();
  const { top } = useSafeAreaInsets();
  const room = useStore(voiceView, (s) => s.open);
  const homeOpen = useStore(homeStore, (s) => s.open);
  const current = room ?? homeOpen;
  const channel = useStore(homeStore, (s) =>
    current
      ? s.channels[current.serverId]?.find((c) => c.id === current.channelId)
      : undefined,
  );
  const [, redraw] = useState(0);
  return (
    <View
      style={[
        styles.panel,
        { backgroundColor: colors['surface-1'], paddingTop: top },
      ]}
    >
      {current && channel ? (
        <ChannelMembers
          key={current.channelId}
          serverId={current.serverId}
          channelId={current.channelId}
          name={channel.name}
          icon={room ? channelIcon(channel) : Hash}
          voice={!!room}
          open={open}
          onClose={onClose}
          tab={tabs.get(current.channelId) ?? 'members'}
          onTab={(next) => {
            tabs.set(current.channelId, next);
            redraw((n) => n + 1);
          }}
        />
      ) : null}
    </View>
  );
}

function ChannelMembers({
  serverId,
  channelId,
  name,
  icon,
  voice,
  open,
  onClose,
  tab,
  onTab,
}: {
  serverId: string;
  channelId: string;
  name: string;
  icon: IconComponent;
  voice: boolean;
  open: boolean;
  onClose: () => void;
  tab: Tab;
  onTab: (tab: Tab) => void;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const offline = useStore(gatewayStore, (s) => s.banner === 'offline');
  const access = useServerAccess(serverId);
  const members = useMembers(serverId, channelId);
  const { now, timeZone } = useChatClock();
  const meId = useStore(sessionStore, (s) => s.user?.id);
  const pins = usePins(channelId, open);
  const abilities = useChannelAbilities(serverId, channelId);
  const seats = useStore(voiceStore, (s) => s.seats);
  const [allInRoom, setAllInRoom] = useState(false);
  // Groups as they were when the drawer opened: no re-sort while it is open (S-HOME-03).
  const snapshot = () => {
    const { others, mine } = presenceStore.getState();
    const statuses: Record<string, string> = Object.fromEntries(
      Object.entries(others).map(([id, p]) => [id, p.status]),
    );
    if (meId) statuses[meId] = mine === 'invisible' ? 'offline' : mine;
    return statuses;
  };
  const [frozen, setFrozen] = useState(snapshot);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setFrozen(snapshot());
    else setAllInRoom(false);
  }
  // Opening asks again: a role given meanwhile changes who sees the channel.
  const { refetch } = members;
  useEffect(() => {
    if (open) void refetch();
  }, [open, refetch]);

  if (!access) return null;
  const list = members.data;
  // S-HOME-08: who sits in the room first (no activity line), then the rest as in S-HOME-03.
  const seated = new Map(
    voice ? seatsIn(seats, channelId).map((m) => [m.user_id, m]) : [],
  );
  const inRoom = drawerGroups(
    (list ?? []).filter((m) => seated.has(m.user.id)),
    () => 'online',
  ).online;
  const groups = drawerGroups(
    (list ?? []).filter((m) => !seated.has(m.user.id)),
    (id) => frozen[id] ?? 'offline',
  );
  const shownInRoom = allInRoom ? inRoom : inRoom.slice(0, IN_ROOM_ROWS);
  const alone =
    access.server.member_count === 1 &&
    list?.length === 1 &&
    list[0]!.user.id === meId;
  const canInvite = hasPermission(access.perms, Permission.CREATE_INVITE);
  const rows: Row[] = [
    ...(inRoom.length
      ? [{ head: t('roomChat.inRoom', { count: inRoom.length }) }]
      : []),
    ...shownInRoom.map((m) => ({ member: m, seat: seated.get(m.user.id) })),
    ...(shownInRoom.length < inRoom.length
      ? [{ more: inRoom.length - shownInRoom.length }]
      : []),
    ...(groups.online.length
      ? [{ head: t('servers.members.online', { count: groups.online.length }) }]
      : []),
    ...groups.online.map((m) => ({ member: m })),
    ...(groups.offline.length
      ? [
          {
            head: t('servers.members.offline', {
              count: groups.offline.length,
            }),
          },
        ]
      : []),
    ...groups.offline.map((m) => ({ member: m })),
  ];

  return (
    <>
      <View style={styles.head}>
        <View style={styles.title}>
          <Icon as={icon} size="base" color="text-tertiary" />
          <Text variant="headline" numberOfLines={1} style={styles.flex}>
            {name}
          </Text>
        </View>
        <SegmentedControl<Tab>
          segments={[
            { key: 'members', label: t('servers.members.tabMembers') },
            // S-HOME-08: a voice channel has no Task Board, so Thành viên · Ghim.
            ...(voice
              ? []
              : [
                  {
                    key: 'tasks' as const,
                    label: t('servers.members.tabTasks'),
                  },
                ]),
            // "Ghim · 3" once there are pins (S-HOME-03 › Nội dung chữ).
            {
              key: 'pins',
              label: t('servers.members.tabPins'),
              count: pins?.length || undefined,
            },
          ]}
          value={tab}
          onChange={onTab}
          dense
        />
      </View>
      {offline && <SystemBanner kind="offline" />}
      {tab === 'pins' ? (
        <PinnedList
          channelId={channelId}
          pins={pins ?? null}
          canUnpin={abilities.canManage}
          online={!offline}
          // S-HOME-03 › Tương tác: close the drawer, bring the message into view.
          onOpen={(m) => {
            onClose();
            requestJump({ channelId, messageId: m.id, times: 1 });
          }}
        />
      ) : tab === 'tasks' ? (
        <TaskBoard
          serverId={serverId}
          channelId={channelId}
          open={open}
          offline={offline}
        />
      ) : members.isLoadingError && !members.isFetching ? (
        <LoadError onRetry={members.refetch} />
      ) : !list ? (
        <View style={styles.loading}>
          {Array.from({ length: 8 }, (_, i) => (
            <View key={i} style={styles.skeletonRow}>
              <Skeleton width={32} height={32} round />
              <Skeleton width="55%" height={12} />
            </View>
          ))}
        </View>
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(r) =>
            'head' in r
              ? r.head
              : 'more' in r
                ? 'more'
                : `${r.seat ? 'in' : 'out'}:${r.member.user.id}`
          }
          ListFooterComponent={
            alone ? (
              <View style={styles.alone}>
                <Text variant="headline" style={styles.center}>
                  {t('servers.members.alone')}
                </Text>
                <Text color="text-secondary" style={styles.center}>
                  {t('servers.members.aloneBody')}
                </Text>
                {canInvite && (
                  <Button
                    variant="secondary"
                    size="S"
                    icon={UserPlus}
                    label={t('servers.members.invite')}
                    onPress={() => openInviteSheet(serverId)}
                  />
                )}
              </View>
            ) : undefined
          }
          renderItem={({ item }) =>
            'head' in item ? (
              <SectionLabel style={styles.group}>{item.head}</SectionLabel>
            ) : 'more' in item ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => setAllInRoom(true)}
                style={({ pressed }) => [
                  styles.more,
                  pressed && { backgroundColor: colors['overlay-pressed'] },
                ]}
              >
                <Text variant="body-sm" color="text-secondary">
                  {t('roomChat.more', { count: item.more })}
                </Text>
              </Pressable>
            ) : (
              <MemberItem
                member={item.member}
                server={access.server}
                roles={access.roles ?? []}
                now={now}
                timeZone={timeZone}
                // C-28 `in-room`: the mic in place of the role, no activity line.
                label={item.seat ? null : undefined}
                right={item.seat && <SeatMic seat={item.seat} />}
                activity={!item.seat}
                onPress={() =>
                  openMemberProfile(item.member.user.id, {
                    serverId: access.server.id,
                  })
                }
              />
            )
          }
        />
      )}
    </>
  );
}

type Row =
  | { head: string }
  | { more: number }
  | { member: ServerMember; seat?: VoiceRoomMember };

// C-28 `in-room` by C-07's mic rule: `mic` when on, `mic-off` when a moderator muted them,
// nothing when they muted themselves (CR-13).
function SeatMic({ seat }: { seat: VoiceRoomMember }) {
  const { t } = useTranslation();
  if (!seat.mod_muted && seat.self_mute) return null;
  return (
    <View
      accessible
      accessibilityLabel={t(
        seat.mod_muted ? 'roomChat.modMuted' : 'roomChat.micOn',
      )}
    >
      <Icon
        as={seat.mod_muted ? MicOff : Mic}
        size="sm"
        color="text-tertiary"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  more: {
    minHeight: size.touch,
    justifyContent: 'center',
    paddingHorizontal: space[3],
  },
  panel: {
    flex: 1,
    borderTopLeftRadius: radius.sheet,
    borderBottomLeftRadius: radius.sheet,
    overflow: 'hidden',
  },
  flex: { flex: 1 },
  head: {
    paddingHorizontal: space[3],
    paddingTop: space[3],
    paddingBottom: space[2],
    gap: space[3],
  },
  title: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  group: {
    minHeight: size.groupTitle,
    paddingTop: space[2],
    paddingHorizontal: space[3],
  },
  loading: { paddingHorizontal: space[3], gap: space[3], paddingTop: space[3] },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2] + space[1],
  },
  alone: {
    alignItems: 'center',
    gap: space[2],
    paddingTop: space[5],
    paddingHorizontal: space[3],
  },
  center: { textAlign: 'center' },
});

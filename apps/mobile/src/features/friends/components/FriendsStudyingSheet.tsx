import type { StudyActivity } from '@nezfocus/shared';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useStore } from 'zustand';
import {
  friendsStore,
  nameOf,
  roomPlace,
  studyingFriends,
} from '../../../domain/friends/friends';
import { presenceStore } from '../../../domain/presence/presence';
import { radius, size, space, useTheme } from '../../../shared/theme';
import { PhaseBadge } from '../../../shared/ui/Focus';
import { BottomSheet } from '../../../shared/ui/Overlay';
import { Avatar, AvatarStack } from '../../../shared/ui/People';
import { Text } from '../../../shared/ui/Text';
import { Pressable } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { Icon } from '../../../shared/ui/Icon';
import { Button } from '../../../shared/ui/Button';
import { listPhaseText } from '../../study/format';

const presenceOf = (id: string) =>
  presenceStore.getState().others[id] ?? {
    user_id: id,
    status: 'offline' as const,
    activity: null,
  };

// 04 › Ai được đếm: one list for the line and the sheet, live with presence.
export function useStudyingFriends() {
  const state = useStore(friendsStore);
  useStore(presenceStore, (s) => s.others);
  return studyingFriends(state, presenceOf);
}

// "còn N phút" moves with the minute, like C-40.
function useNow() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

// S-STUDY-02 line "{N} bạn đang học lúc này": hidden when nobody (P1-B2.2 #82 left it for #19).
export function FriendsStudyingLine({
  count,
  people,
  onPress,
}: {
  count: number;
  people: { name: string; uri?: string | null }[];
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  if (!count) return null;
  const line = t('friends.studying.line', { count });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={line}
      onPress={onPress}
      style={({ pressed }) => [
        styles.line,
        pressed && { backgroundColor: colors['overlay-pressed'] },
      ]}
    >
      <AvatarStack people={people} size={24} />
      <Text variant="label" weight="500" color="text-secondary">
        {line}
      </Text>
      <Icon as={ChevronRight} size="xs" color="text-secondary" />
    </Pressable>
  );
}

// S-STUDY-02 `friends-sheet`: over the Solo screen, which keeps running.
export function FriendsStudyingSheet({
  visible,
  onDismiss,
  onOpenRoom,
}: {
  visible: boolean;
  onDismiss: () => void;
  // "Vào": the room's preview (S-ROOM-01 / S-ROOM-02 `not-joined`).
  onOpenRoom?: (room: { serverId: string; channelId: string }) => void;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const live = useStudyingFriends();
  const now = useNow();
  // 04 › Bạn bè đang học: the order is taken when the sheet opens, not re-sorted while read.
  const [order, setOrder] = useState<string[] | null>(null);
  if (visible && !order) setOrder(live.map((x) => x.r.user.id));
  if (!visible && order) setOrder(null);
  const at = (id: string) => {
    const i = order?.indexOf(id) ?? -1;
    return i < 0 ? Number.MAX_SAFE_INTEGER : i;
  };
  const rows = [...live].sort((a, b) => at(a.r.user.id) - at(b.r.user.id));
  return (
    <BottomSheet
      visible={visible}
      title={t('friends.studying.title')}
      titleRight={
        <Text variant="label" color="text-secondary">
          {t('friends.studying.count', { count: rows.length })}
        </Text>
      }
      onDismiss={onDismiss}
    >
      {rows.map(({ r, activity }) => {
        const name = nameOf(r.user);
        return (
          <View
            key={r.user.id}
            style={[styles.row, { borderBottomColor: colors.border }]}
          >
            <Avatar name={name} uri={r.user.avatar?.['128']} size={32} />
            <View style={styles.info}>
              <Text weight="600" numberOfLines={1}>
                {name}
              </Text>
              <Where activity={activity} now={now} />
            </View>
            {activity.kind === 'group_study' && activity.room && onOpenRoom && (
              <Button
                label={t('friends.studying.join')}
                variant="secondary"
                size="S"
                onPress={() =>
                  onOpenRoom({
                    serverId: activity.room!.server_id,
                    channelId: activity.room!.channel_id,
                  })
                }
              />
            )}
          </View>
        );
      })}
    </BottomSheet>
  );
}

function Where({ activity, now }: { activity: StudyActivity; now: number }) {
  const { t } = useTranslation();
  if (activity.kind === 'solo')
    return (
      <Text variant="label" color="text-secondary">
        {t('friends.studying.solo')}
      </Text>
    );
  const room = activity.kind === 'group_study' ? activity.room : null;
  if (!room)
    return (
      <Text variant="label" color="text-secondary">
        {t('friends.studying.group')}
      </Text>
    );
  const remainingMs = room.phase_ends_at
    ? Math.max(0, Date.parse(room.phase_ends_at) - now)
    : null;
  return (
    <>
      {room.state === 'paused' ? (
        <PhaseBadge
          phase={room.phase}
          state="paused"
          size="S"
          label={t('study.phase.pausedShort')}
        />
      ) : (
        <PhaseBadge
          phase={room.phase}
          size="S"
          {...(remainingMs === null
            ? { label: t(`study.phase.${room.phase}`) }
            : listPhaseText(t, room.phase, remainingMs))}
        />
      )}
      <Text variant="label" color="text-secondary" numberOfLines={1}>
        {roomPlace(room)}
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    alignSelf: 'center',
    minHeight: size.touch,
    paddingHorizontal: space[2],
    borderRadius: radius.button,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12, // frame `inejM` rows: pad [12, 0], gap 12
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  info: { flex: 1, minWidth: 0, gap: 2 },
});

import { hasPermission, Permission } from '@nezfocus/shared';
import { useTranslation } from 'react-i18next';
import { Share } from 'react-native';
import { useStore } from 'zustand';
import { inviteRepository } from '../../../data/invites';
import {
  DEFAULT_INVITE_SETTINGS,
  getInvite,
  inviteCache,
} from '../../../domain/invites/inviteSheet';
import { roomShareUrl } from '../../../domain/invites/roomInvite';
import { homeStore } from '../../../domain/servers/homeStore';
import { showToast } from '../../../shared/ui/Toast';

// S-HOME-07 `room` (REQ-STUDY-16): "Mời vào phòng" → the Android share sheet. No push, no inbox item.
export function useShareRoom(
  serverId: string,
  channelId: string,
  room: string,
  perms: bigint,
) {
  const { t } = useTranslation();
  const server = useStore(
    homeStore,
    (s) => s.servers?.find((x) => x.id === serverId)?.name ?? '',
  );
  return async () => {
    const url = await roomShareUrl({
      serverId,
      channelId,
      canInvite: hasPermission(perms, Permission.CREATE_INVITE),
      invite: async (id) => {
        // Default settings (7 days, no limit); the backend hands back my live one if any.
        const r = await getInvite(
          inviteRepository,
          id,
          DEFAULT_INVITE_SETTINGS,
          inviteCache,
        );
        if (!r.ok) throw new Error(r.error);
        return r.invite;
      },
    });
    if (!url) return showToast({ message: t('room.shareFailed') });
    await Share.share({
      message: t('room.shareMessage', { room, server, url }),
    });
  };
}

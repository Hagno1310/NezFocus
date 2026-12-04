import { Permission, type InboxItem } from '@nezfocus/shared';
import { EyeOff, Trash2 } from 'lucide-react-native';
import { localMessages } from '../../data/messages';
import { taskRepository } from '../../data/tasks';
import { hideDmList } from '../../domain/dm/dmStore';
import { openMemberProfile } from '../../domain/friends/profileSheet';
import { inboxTarget } from '../../domain/inbox/inboxTarget';
import { channelPermsIn } from '../../domain/servers/channelPermissions';
import {
  homeStore,
  openChannel,
  selectServer,
} from '../../domain/servers/homeStore';
import { sessionStore } from '../../domain/session/sessionStore';
import { taskFailure } from '../../domain/tasks/taskFailure';
import { requestTaskScreen } from '../../domain/tasks/taskNav';
import { i18n } from '../../shared/i18n';
import { showToast } from '../../shared/ui/Toast';
import { openMessageLink } from '../chat/openMessageLink';

export type InboxNavigation = {
  showHome(): void; // the Home tab at its root, where the opened channel / DM shows
  openReports(serverId: string): void; // S-SET-05 `pending`
  openServerSettings(serverId: string): void; // S-SET-01
  openEditProfile(): void; // S-ME-01
};

// What a tap finds out before the list has caught up: these items go from the cache.
export type DropItems = (gone: (i: InboxItem) => boolean) => void;

// 06 › Edge case `lost-access-tap`: the channel is known to be out of sight (server left, or
// VIEW_CHANNEL gone). Unknown (drawer not loaded yet) → openMessageLink decides.
function lostChannel(serverId: string, channelId: string) {
  const home = homeStore.getState();
  if (!home.servers) return false;
  if (!home.servers.some((s) => s.id === serverId)) return true;
  if (!home.channels[serverId]) return false;
  const me = sessionStore.getState().user?.id ?? null;
  return !(
    channelPermsIn(home, me, serverId, channelId) & Permission.VIEW_CHANNEL
  );
}

// REQ-NOTIF-05 AC2, spec 06 › S-NOTI-01 "Đi tới" and its Edge cases.
export async function openInboxItem(
  item: InboxItem,
  nav: InboxNavigation,
  drop: DropItems,
) {
  const t = i18n.t.bind(i18n);
  const target = inboxTarget(item);
  switch (target.kind) {
    case 'message': {
      const { link } = target;
      if (
        link.kind === 'channel' &&
        lostChannel(link.serverId, link.channelId)
      ) {
        showToast({ icon: EyeOff, message: t('inbox.lostChannel') });
        drop((i) => i.channel?.id === link.channelId);
        return;
      }
      // AC11: a message deleted meanwhile → the channel as if tapped + Toast (openMessageLink);
      // its item goes with the NOTIFICATION_DELETE already on its way.
      if ((await openMessageLink(link)) === 'opened') nav.showHome();
      return;
    }
    case 'task': {
      // AC10: deleted just now → stay here. Anything else (Task Board off, offline) opens
      // S-TASK-02, which shows `lost-access` or its cache by itself.
      const gone = await taskRepository
        .get(target.taskId)
        .then(() => false)
        .catch((err: unknown) => taskFailure(err) === 'gone');
      if (gone) {
        showToast({ icon: Trash2, message: t('inbox.taskDeleted') });
        drop((i) => i.task_id === target.taskId);
        return;
      }
      requestTaskScreen({ screen: 'detail', taskId: target.taskId });
      return;
    }
    case 'profile':
      openMemberProfile(target.userId);
      return;
    case 'reports':
      nav.openReports(target.serverId);
      return;
    case 'server-settings':
      nav.openServerSettings(target.serverId);
      return;
    case 'edit-profile':
      nav.openEditProfile();
      return;
    case 'server': {
      const { serverId } = target;
      if (!homeStore.getState().servers?.some((s) => s.id === serverId)) return;
      hideDmList();
      const channelId = await localMessages
        .lastOpened(serverId)
        .catch(() => null);
      if (channelId) openChannel({ serverId, channelId });
      else selectServer(serverId);
      nav.showHome();
      return;
    }
    case 'none':
      return;
  }
}

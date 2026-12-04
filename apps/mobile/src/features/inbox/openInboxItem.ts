import { Permission, type InboxItem } from '@nezfocus/shared';
import { EyeOff, Lock, Trash2 } from 'lucide-react-native';
import { localMessages } from '../../data/messages';
import { hideDmList, showDm } from '../../domain/dm/dmStore';
import { openMemberProfile } from '../../domain/friends/profileSheet';
import { inboxTarget } from '../../domain/inbox/inboxTarget';
import { requestJump } from '../../domain/messages/jumps';
import type { NezfocusLink } from '../../domain/messages/links';
import { channelPermsIn } from '../../domain/servers/channelPermissions';
import {
  homeStore,
  isVoiceChannel,
  openChannel,
  selectServer,
} from '../../domain/servers/homeStore';
import {
  myServerPermissions,
  serverSettingsRows,
} from '../../domain/servers/serverAccess';
import { sessionStore } from '../../domain/session/sessionStore';
import { requestTaskScreen } from '../../domain/tasks/taskNav';
import { openRoomChat } from '../../domain/voice/voiceView';
import { i18n } from '../../shared/i18n';
import { showToast } from '../../shared/ui/Toast';
import { openMessageLink } from '../chat/openMessageLink';

export type InboxNavigation = {
  showHome(): void; // the Home tab at its root, where the opened channel / DM shows
  openReports(serverId: string): void; // S-SET-05 `pending`
  openServerSettings(serverId: string): void; // S-SET-01
  openEditProfile(): void; // S-ME-01
};

export type OpenContext = {
  online: boolean;
  // POST read answered 40401: the item (and so its source) is gone (AC10).
  gone: () => Promise<boolean>;
  // What a tap finds out before the list has caught up: these items go from the cache.
  drop: (gone: (i: InboxItem) => boolean) => void;
};

const me = () => sessionStore.getState().user?.id ?? null;

// The drawer's verdict: true = known out of sight; false = fine or not known yet.
const notMember = (serverId: string) => {
  const servers = homeStore.getState().servers;
  return !!servers && !servers.some((s) => s.id === serverId);
};

function lostChannel(serverId: string, channelId: string) {
  const home = homeStore.getState();
  if (!home.channels[serverId] || notMember(serverId)) return false;
  return !(
    channelPermsIn(home, me(), serverId, channelId) & Permission.VIEW_CHANNEL
  );
}

// 06 › Edge case `reports_pending`: MANAGE_MESSAGES gone just now (roles known only).
function lostReports(serverId: string) {
  const home = homeStore.getState();
  const server = home.servers?.find((s) => s.id === serverId);
  const roles = home.roles[serverId];
  if (!server || !roles) return false;
  const perms = myServerPermissions(
    server,
    roles,
    me(),
    home.myRoleIds[serverId],
  );
  return !serverSettingsRows(perms, server.owner_id === me()).includes(
    'reports',
  );
}

// 06 `offline`: the screen opens from the cache, no network check on the way.
function openCached(link: NezfocusLink) {
  if (link.kind === 'dm') showDm(link.channelId);
  else
    (isVoiceChannel(link.serverId, link.channelId)
      ? openRoomChat
      : openChannel)({ serverId: link.serverId, channelId: link.channelId });
  if (link.messageId)
    requestJump({
      channelId: link.channelId,
      messageId: link.messageId,
      times: 2,
    });
}

// REQ-NOTIF-05 AC2, spec 06 › S-NOTI-01 "Đi tới" and its Edge cases.
export async function openInboxItem(
  item: InboxItem,
  nav: InboxNavigation,
  { online, gone, drop }: OpenContext,
) {
  const t = i18n.t.bind(i18n);
  const target = inboxTarget(item);
  switch (target.kind) {
    case 'message': {
      const { link } = target;
      if (link.kind === 'channel') {
        // `lost-access-tap`: out of the server → its items go; channel hidden → that channel's.
        if (
          notMember(link.serverId) ||
          lostChannel(link.serverId, link.channelId)
        ) {
          showToast({ icon: EyeOff, message: t('inbox.lostChannel') });
          drop((i) =>
            notMember(link.serverId)
              ? i.server?.id === link.serverId
              : i.channel?.id === link.channelId,
          );
          return;
        }
      }
      if (!online) {
        openCached(link);
        nav.showHome();
        return;
      }
      // AC11: a message deleted meanwhile → the channel as if tapped + Toast (openMessageLink);
      // its item goes with the NOTIFICATION_DELETE already on its way.
      if ((await openMessageLink(link)) === 'opened') nav.showHome();
      return;
    }
    case 'task':
      // AC10: the task's items go with the task, so 40401 on the read = deleted. A Task Board
      // turned off keeps them: S-TASK-02 shows `lost-access` by itself (CR-17 #11).
      if (await gone()) {
        showToast({ icon: Trash2, message: t('inbox.taskDeleted') });
        drop((i) => i.task_id === target.taskId);
        return;
      }
      requestTaskScreen({ screen: 'detail', taskId: target.taskId });
      return;
    case 'profile':
      openMemberProfile(target.userId);
      return;
    case 'reports':
      if (lostReports(target.serverId)) {
        showToast({ icon: Lock, message: t('chat.noLongerAllowed') });
        return;
      }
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

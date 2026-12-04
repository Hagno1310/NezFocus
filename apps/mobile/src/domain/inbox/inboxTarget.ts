import type { InboxItem } from '@nezfocus/shared';
import type { NezfocusLink } from '../messages/links';

// Spec 06 › S-NOTI-01 "Đi tới": where a tapped item leads; `none` = only marked read.
export type InboxTarget =
  | { kind: 'message'; link: NezfocusLink } // S-HOME-01 / S-HOME-08 / S-DM-02
  | { kind: 'task'; taskId: string } // S-TASK-02 with today's data (CR-21)
  | { kind: 'profile'; userId: string } // S-HOME-10 `outside-server` (CR-25)
  | { kind: 'reports'; serverId: string } // S-SET-05 `pending`
  | { kind: 'server-settings'; serverId: string } // S-SET-01
  | { kind: 'edit-profile' } // S-ME-01
  | { kind: 'server'; serverId: string } // the channel opened last there
  | { kind: 'none' };

const NONE: InboxTarget = { kind: 'none' };

export function inboxTarget(item: InboxItem): InboxTarget {
  switch (item.type) {
    case 'mention':
    case 'reply': {
      const { server_id, channel_id, message_id } = item.data;
      return {
        kind: 'message',
        link: {
          kind: 'channel',
          serverId: server_id,
          channelId: channel_id,
          messageId: message_id,
        },
      };
    }
    case 'task_assigned':
    case 'task_reminder':
    case 'task_unassigned':
      return item.task_id ? { kind: 'task', taskId: item.task_id } : NONE;
    case 'missed_call':
      return {
        kind: 'message',
        link: { kind: 'dm', channelId: item.data.channel_id },
      };
    case 'friend_request':
    case 'friend_accepted':
      return { kind: 'profile', userId: item.data.actor_id };
    case 'report_reviewed': {
      // A message in a server → its channel at the end (the message may be gone, no Toast).
      const { target_type, server_id, channel_id } = item.data;
      return target_type === 'message' && server_id && channel_id
        ? {
            kind: 'message',
            link: {
              kind: 'channel',
              serverId: server_id,
              channelId: channel_id,
            },
          }
        : NONE;
    }
    case 'reports_pending':
      return { kind: 'reports', serverId: item.data.server_id };
    case 'owner_transferred':
      return { kind: 'server-settings', serverId: item.data.server_id };
    case 'profile_reset':
      return { kind: 'edit-profile' };
    case 'moderation':
      // A timeout opens the server (its composer locked); after a kick / ban there is nothing.
      return item.data.action === 'timeout' ||
        item.data.action === 'timeout_changed'
        ? { kind: 'server', serverId: item.data.server_id }
        : NONE;
    case 'server_removed':
      return NONE;
  }
}

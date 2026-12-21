import {
  APP_LINK_HOST,
  APP_LINK_ORIGIN,
  type ChannelResponse,
} from '@nezfocus/shared';
import { channelKind, type ChannelKind } from '../servers/channels';

// REQ-MSG-05 "Link tin nhắn" (CR-19), SRS 7.3.5: the NezFocus links the app opens itself.
const ORIGIN = APP_LINK_ORIGIN;
const ID = /^\d{1,20}$/;

export type NezfocusLink =
  | { kind: 'channel'; serverId: string; channelId: string; messageId?: string }
  | { kind: 'dm'; channelId: string; messageId?: string };

// STUDY-16 AC4: a channel for members only.
export const channelLinkOf = (serverId: string, channelId: string) =>
  `${ORIGIN}/channels/${serverId}/${channelId}`;

// "Sao chép link tin": a server channel or a DM (serverId null).
export const messageLinkOf = (
  serverId: string | null,
  channelId: string,
  messageId: string,
) =>
  serverId
    ? `${ORIGIN}/channels/${serverId}/${channelId}/${messageId}`
    : `${ORIGIN}/dm/${channelId}/${messageId}`;

// null: not ours, or another NezFocus path (/invite/, /tasks/: links of their own, 02).
export function parseNezfocusLink(url: string): NezfocusLink | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' || u.host !== APP_LINK_HOST) return null;
  const parts = u.pathname.split('/').filter(Boolean);
  if (!parts.slice(1).every((p) => ID.test(p))) return null;
  const [kind, a, b, c] = parts;
  if (kind === 'channels' && a && b && parts.length <= 4)
    return { kind: 'channel', serverId: a, channelId: b, messageId: c };
  if (kind === 'dm' && a && parts.length <= 3)
    return { kind: 'dm', channelId: a, messageId: b };
  return null;
}

// SRS 3.1 Deep link `/tasks/<id>`: S-TASK-02, opened in the app (CR-19); a plain link in chat
// (C-10 › Link NezFocus).
export function taskIdOfLink(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' || u.host !== APP_LINK_HOST) return null;
  const [kind, id, ...rest] = u.pathname.split('/').filter(Boolean);
  return kind === 'tasks' && id && ID.test(id) && !rest.length ? id : null;
}

// S-HOME-01 `nezfocus-links`: a message link shows `message-square`, a channel link its C-05
// icon (a Study Room `lamp-desk`); channels of that server not loaded yet: `hash`.
export const linkChipKind = (
  link: NezfocusLink,
  channel?: Pick<ChannelResponse, 'type' | 'focus_control'>,
): 'message' | ChannelKind =>
  link.messageId ? 'message' : channel ? channelKind(channel) : 'text';

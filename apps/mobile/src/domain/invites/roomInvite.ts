import { inviteUrl } from '@nezfocus/shared';
import { channelLinkOf } from '../messages/links';

// REQ-STUDY-16 AC1 / AC4: an invite into the room (my live one is reused by the backend), or
// without CREATE_INVITE the channel link only members open. null: no link could be made.
export async function roomShareUrl(r: {
  serverId: string;
  channelId: string;
  canInvite: boolean;
  invite: (channelId: string) => Promise<{ code: string }>;
}): Promise<string | null> {
  if (!r.canInvite) return channelLinkOf(r.serverId, r.channelId);
  try {
    const { code } = await r.invite(r.channelId);
    return inviteUrl(code, r.channelId);
  } catch {
    return null;
  }
}

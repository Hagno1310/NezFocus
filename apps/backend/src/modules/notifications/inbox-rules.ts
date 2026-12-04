export type Seen = {
  blocked: Set<string>; // either way (CR-28 #36, like push)
  viewable: Set<string>; // channel ids with VIEW_CHANNEL
  memberOf: Set<string>; // server ids
  manages: Set<string>; // server ids with MANAGE_MESSAGES
};

// What must hold for a row to show; nothing = never hidden.
export type Needs = {
  actor?: string;
  channel?: string;
  member?: string;
  manage?: string;
};

type Row = { type: string; data: Record<string, unknown> };
export const str = (v: unknown) => (typeof v === 'string' ? v : undefined);

// REQ-NOTIF-05 "Gỡ khi nguồn biến mất", read at list time (spec 06 › Chốt khi làm code).
export function inboxNeeds({ type, data }: Row): Needs {
  const actor = str(data.actor_id);
  const withActor = (n: Needs): Needs => (actor ? { actor, ...n } : n);
  switch (type) {
    case 'moderation': // the only word left once the user is out (22/10/2026)
    case 'server_removed':
    case 'profile_reset':
      return {};
    case 'reports_pending':
      return { manage: str(data.server_id) };
    case 'owner_transferred':
      // auto (CR-29): actor_id is the locked former Owner, not someone who acted.
      return data.auto
        ? { member: str(data.server_id) }
        : withActor({ member: str(data.server_id) });
    case 'report_reviewed':
      if (data.target_type === 'server' || !data.server_id) return {};
      return data.target_type === 'message'
        ? { channel: str(data.channel_id) }
        : { member: str(data.server_id) };
    case 'friend_request':
    case 'friend_accepted':
    case 'missed_call':
      return withActor({});
    default: // mention, reply, task_*: a channel's
      return withActor({ channel: str(data.channel_id) });
  }
}

export function isVisible(row: Row, seen: Seen) {
  const n = inboxNeeds(row);
  return (
    (!n.actor || !seen.blocked.has(n.actor)) &&
    (!n.channel || seen.viewable.has(n.channel)) &&
    (!n.member || seen.memberOf.has(n.member)) &&
    (!n.manage || seen.manages.has(n.manage))
  );
}

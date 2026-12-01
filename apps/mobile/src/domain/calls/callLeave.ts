// What leaving the room for a call keeps and hands over (spec 03 › Nghe / gọi khi đang ở phòng):
// minutes only from 1 as a Participant; the next Host only when I host the running session.
export type LeavePart =
  | { key: 'call.leave.kept'; minutes: number }
  | { key: 'call.leave.successor'; name: string }
  | { key: 'call.leave.noSuccessor' };

export function leaveParts(r: {
  minutes: number | null;
  host: { successor: string | null } | null;
}): LeavePart[] {
  const parts: LeavePart[] = [];
  if (r.minutes !== null && r.minutes >= 1)
    parts.push({ key: 'call.leave.kept', minutes: r.minutes });
  if (r.host)
    parts.push(
      r.host.successor
        ? { key: 'call.leave.successor', name: r.host.successor }
        : { key: 'call.leave.noSuccessor' },
    );
  return parts;
}

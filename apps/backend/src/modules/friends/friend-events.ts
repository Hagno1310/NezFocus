// In-process (DEC-14): REQ-FRIEND-03, a block ends a call between the two (CR-25 #3).
export const USER_BLOCKED = 'friends.blocked';
export type UserBlocked = { blockerId: bigint; blockedId: bigint };

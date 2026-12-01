// Who may get a token for `call:<id>` (SRS 5.5): a side of an answered call. Provided by the
// calls module from its repository, so voice and calls do not inject each other.
export abstract class CallMembership {
  abstract canJoin(userId: bigint, callId: bigint): Promise<boolean>;
}

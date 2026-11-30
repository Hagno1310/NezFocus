import { Inject, Injectable } from '@nestjs/common';
import { and, eq, inArray, sql, type SQL } from 'drizzle-orm';
import { DB, type Db } from '../../db/db.module.js';
import {
  callParticipants,
  callSessions,
  type CallRow,
} from './calls.schema.js';

export type CallRecord = CallRow & { calleeId: bigint };
export type CallParticipant = {
  userId: bigint;
  joinedAt: Date | null;
  leftAt: Date | null;
};
export type NewCall = Pick<
  CallRow,
  'id' | 'channelId' | 'initiatorId' | 'hasVideo' | 'startedAt' | 'livekitRoom'
> &
  Partial<Pick<CallRow, 'status' | 'endReason' | 'endedAt'>> & {
    calleeId: bigint;
  };
export type CallPatch = Partial<
  Pick<CallRow, 'status' | 'endReason' | 'endedAt' | 'answeredAt'>
> & { response?: 'accepted' | 'declined' | 'missed' };
// Who may move the call: its caller, its callee, either of them, or the system (null user).
export type CallSide = 'caller' | 'callee' | 'either';

const ONGOING = ['ringing', 'active'];

// The one other person: DM 1-1 only (group calls are v1.x, DMVC-02).
const calleeOf = sql<string>`(select ${callParticipants.userId} from ${callParticipants}
  where ${callParticipants.callId} = ${callSessions.id}
  and ${callParticipants.userId} <> ${callSessions.initiatorId} limit 1)`;

@Injectable()
export class CallsRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  // CallMembership (voice token for `call:<id>`): a side of an answered call.
  async canJoin(userId: bigint, callId: bigint) {
    const call = await this.get(callId);
    return (
      call?.status === 'active' &&
      (call.initiatorId === userId || call.calleeId === userId)
    );
  }

  async get(id: bigint) {
    return this.one(eq(callSessions.id, id));
  }

  async ongoing(channelId: bigint) {
    return this.one(
      and(
        eq(callSessions.channelId, channelId),
        inArray(callSessions.status, ONGOING),
      ),
    );
  }

  // DMVC-01 AC4: in a call, calling out, or ringing with one coming in.
  async isBusy(userId: bigint) {
    const [row] = await this.db
      .select({ id: callSessions.id })
      .from(callParticipants)
      .innerJoin(callSessions, eq(callSessions.id, callParticipants.callId))
      .where(
        and(
          eq(callParticipants.userId, userId),
          inArray(callSessions.status, ONGOING),
        ),
      )
      .limit(1);
    return !!row;
  }

  async between(a: bigint, b: bigint) {
    const both = sql`(select count(*) from ${callParticipants}
      where ${callParticipants.callId} = ${callSessions.id}
      and ${callParticipants.userId} in (${a}, ${b})) = 2`;
    return this.one(and(inArray(callSessions.status, ONGOING), both));
  }

  async insert(call: NewCall): Promise<CallRecord> {
    const { calleeId, ...row } = call;
    return this.db.transaction(async (tx) => {
      const [saved] = await tx.insert(callSessions).values(row).returning();
      await tx.insert(callParticipants).values([
        { callId: row.id, userId: row.initiatorId, response: 'accepted' },
        {
          callId: row.id,
          userId: calleeId,
          response: row.status === 'missed' ? 'missed' : null,
        },
      ]);
      return { ...saved!, calleeId };
    });
  }

  // Only from `from`: a call that already moved on is left as it is (undefined).
  async transition(
    id: bigint,
    userId: bigint | null,
    side: CallSide,
    from: string[],
    patch: CallPatch,
  ): Promise<CallRecord | undefined> {
    const { response, ...fields } = patch;
    return this.db.transaction(async (tx) => {
      const call = await this.one(eq(callSessions.id, id), tx);
      if (!call || !from.includes(call.status)) return undefined;
      if (userId !== null) {
        const caller = call.initiatorId === userId;
        const callee = call.calleeId === userId;
        const ok =
          side === 'caller'
            ? caller
            : side === 'callee'
              ? callee
              : caller || callee;
        if (!ok) return undefined;
      }
      const [row] = await tx
        .update(callSessions)
        .set(fields)
        .where(and(eq(callSessions.id, id), inArray(callSessions.status, from)))
        .returning();
      if (!row) return undefined;
      if (response)
        await tx
          .update(callParticipants)
          .set({ response })
          .where(
            and(
              eq(callParticipants.callId, id),
              eq(callParticipants.userId, call.calleeId),
            ),
          );
      return { ...row, calleeId: call.calleeId };
    });
  }

  async participants(callId: bigint): Promise<CallParticipant[]> {
    return this.db
      .select({
        userId: callParticipants.userId,
        joinedAt: callParticipants.joinedAt,
        leftAt: callParticipants.leftAt,
      })
      .from(callParticipants)
      .where(eq(callParticipants.callId, callId));
  }

  // LiveKit join / leave of an active call; false when the call is not active.
  async media(callId: bigint, userId: bigint, joined: boolean, at: Date) {
    const active = sql`exists (select 1 from ${callSessions}
      where ${callSessions.id} = ${callId} and ${callSessions.status} = 'active')`;
    const rows = await this.db
      .update(callParticipants)
      .set(
        joined
          ? {
              joinedAt: sql`coalesce(${callParticipants.joinedAt}, ${at.toISOString()}::timestamptz)`,
              leftAt: null,
            }
          : { leftAt: at },
      )
      .where(
        and(
          eq(callParticipants.callId, callId),
          eq(callParticipants.userId, userId),
          active,
        ),
      )
      .returning({ userId: callParticipants.userId });
    return rows.length > 0;
  }

  private async one(where: SQL | undefined, db: Pick<Db, 'select'> = this.db) {
    const [row] = await db
      .select({ call: callSessions, callee: calleeOf })
      .from(callSessions)
      .where(where)
      .limit(1);
    return row ? { ...row.call, calleeId: BigInt(row.callee) } : undefined;
  }
}

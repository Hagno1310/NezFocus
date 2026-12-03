import { Inject, Injectable } from '@nestjs/common';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { DB, type Db, type Tx } from '../../db/db.module.js';
import {
  adminAccounts,
  adminSessions,
  type AdminAccountRow,
  type AdminRevokeReason,
} from './admin.schema.js';

export type AdminSessionState = {
  expiresAt: Date;
  revokedAt: Date | null;
  revokeReason: AdminRevokeReason | null;
  admin: AdminAccountRow;
};

@Injectable()
export class AdminSessionsRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  async insert(row: typeof adminSessions.$inferInsert) {
    await this.db.insert(adminSessions).values(row);
  }

  async find(tokenHash: Buffer): Promise<AdminSessionState | undefined> {
    const [row] = await this.db
      .select({
        expiresAt: adminSessions.expiresAt,
        revokedAt: adminSessions.revokedAt,
        revokeReason: adminSessions.revokeReason,
        admin: adminAccounts,
      })
      .from(adminSessions)
      .innerJoin(adminAccounts, eq(adminAccounts.id, adminSessions.adminId))
      .where(eq(adminSessions.tokenHash, tokenHash));
    return row;
  }

  async revoke(tokenHash: Buffer, reason: AdminRevokeReason, now: Date) {
    await this.db
      .update(adminSessions)
      .set({ revokedAt: now, revokeReason: reason })
      .where(
        and(
          eq(adminSessions.tokenHash, tokenHash),
          isNull(adminSessions.revokedAt),
        ),
      );
  }

  // REQ-ADMIN-01 AC4: every live session of the account, in every browser.
  async revokeAll(
    tx: Tx,
    adminId: bigint,
    reason: AdminRevokeReason,
    now: Date,
  ) {
    await tx
      .update(adminSessions)
      .set({ revokedAt: now, revokeReason: reason })
      .where(
        and(
          eq(adminSessions.adminId, adminId),
          isNull(adminSessions.revokedAt),
          gt(adminSessions.expiresAt, now),
        ),
      );
  }
}

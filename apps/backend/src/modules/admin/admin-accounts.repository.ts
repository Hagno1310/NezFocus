import { Inject, Injectable } from '@nestjs/common';
import { asc, eq } from 'drizzle-orm';
import { DB, type Db, type Tx } from '../../db/db.module.js';
import {
  adminAccounts,
  platformAuditLogs,
  type AdminAccountRow,
  type PlatformAuditRow,
} from './admin.schema.js';

@Injectable()
export class AdminAccountsRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  transaction<T>(work: (tx: Tx) => Promise<T>): Promise<T> {
    return this.db.transaction(work);
  }

  async findByEmail(email: string): Promise<AdminAccountRow | undefined> {
    const [row] = await this.db
      .select()
      .from(adminAccounts)
      .where(eq(adminAccounts.email, email));
    return row;
  }

  async findById(id: bigint): Promise<AdminAccountRow | undefined> {
    const [row] = await this.db
      .select()
      .from(adminAccounts)
      .where(eq(adminAccounts.id, id));
    return row;
  }

  list(): Promise<AdminAccountRow[]> {
    return this.db
      .select()
      .from(adminAccounts)
      .orderBy(asc(adminAccounts.createdAt), asc(adminAccounts.id));
  }

  async insert(tx: Tx, row: typeof adminAccounts.$inferInsert) {
    await tx.insert(adminAccounts).values(row);
  }

  async recordLogin(id: bigint, at: Date) {
    await this.db
      .update(adminAccounts)
      .set({ lastLoginAt: at })
      .where(eq(adminAccounts.id, id));
  }

  async update(
    tx: Tx,
    id: bigint,
    patch: Partial<
      Pick<AdminAccountRow, 'displayName' | 'passwordHash' | 'disabledAt'>
    >,
  ) {
    await tx.update(adminAccounts).set(patch).where(eq(adminAccounts.id, id));
  }

  // REQ-ADMIN-06: insert only; the table refuses UPDATE / DELETE (migration 0031).
  async audit(tx: Tx, row: PlatformAuditRow) {
    await tx.insert(platformAuditLogs).values(row);
  }
}

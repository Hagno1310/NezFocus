import { Inject, Injectable } from '@nestjs/common';
import { Clock } from '../../../common/clock.js';
import { SnowflakeGenerator } from '../../../common/snowflake.js';
import { DB, type Db } from '../../../db/db.module.js';
import { platformAuditLogs, type PlatformAuditRow } from '../admin.schema.js';

export type PlatformAuditEntry = Omit<PlatformAuditRow, 'id' | 'createdAt'>;

// REQ-ADMIN-06: one row per admin decision; admin_id NULL = "Tự động" (or the CLI menu).
@Injectable()
export class PlatformAuditLog {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly ids: SnowflakeGenerator,
    private readonly clock: Clock,
  ) {}

  async record(entry: PlatformAuditEntry): Promise<bigint> {
    const id = this.ids.next();
    await this.db
      .insert(platformAuditLogs)
      .values({ ...entry, id, createdAt: this.clock.now() });
    return id;
  }
}

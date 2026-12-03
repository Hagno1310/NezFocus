import { Inject, Injectable } from '@nestjs/common';
import { localDateIn } from '@nezfocus/shared';
import { Clock } from '../../common/clock.js';
import { DB, type Db } from '../../db/db.module.js';
import { userDailyActivity } from './activity.schema.js';

// REQ-ADMIN-02: the admin web counts days in Vietnam time, whatever the user's own time zone.
export const ADMIN_TIMEZONE = 'Asia/Ho_Chi_Minh';

// REQ-ADMIN-02 AC3: a user who connects on two days is active on both. Idempotent.
// ponytail: a socket kept open across midnight without reconnecting adds no row for the new day;
// a daily heartbeat would close that gap.
@Injectable()
export class ActivityRecorder {
  // Skips the insert when this process already wrote the user's row for today.
  private readonly written = new Map<bigint, string>();

  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly clock: Clock,
  ) {}

  async record(userId: bigint): Promise<void> {
    const today = localDateIn(this.clock.now().getTime(), ADMIN_TIMEZONE);
    if (this.written.get(userId) === today) return;
    await this.db
      .insert(userDailyActivity)
      .values({ userId, localDate: today })
      .onConflictDoNothing();
    this.written.set(userId, today);
  }
}

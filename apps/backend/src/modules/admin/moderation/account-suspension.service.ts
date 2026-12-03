import { Injectable } from '@nestjs/common';
import type { ReportReason, SuspensionDuration } from '@nezfocus/shared';
import { Clock } from '../../../common/clock.js';
import { SessionService } from '../../auth/session.service.js';
import {
  ServerLifecycleService,
  type SuccessionResult,
} from '../../servers/server-lifecycle.service.js';
import { isSuspended, suspensionEnd } from '../../users/suspension.js';
import { UsersRepository } from '../../users/users.repository.js';
import { PlatformAuditLog } from './platform-audit-log.js';

export type SuspensionRequest = {
  duration: SuspensionDuration;
  reason: ReportReason;
  message: string | null;
  reportTargetId?: bigint; // the case it came from, for the "Tự động" rows
};

export type SuspensionDone = {
  until: Date | null;
  previousUntil: Date | null | undefined; // undefined: was not locked
  servers: SuccessionResult[];
};

// REQ-SAFE-02, apart from the report flow so the user page (P4-A4.6 #180) calls it too. No inbox
// item; the caller writes its own platform_audit_logs row and closes any report.
@Injectable()
export class AccountSuspensionService {
  constructor(
    private readonly users: UsersRepository,
    private readonly sessions: SessionService,
    private readonly lifecycle: ServerLifecycleService,
    private readonly audit: PlatformAuditLog,
    private readonly clock: Clock,
  ) {}

  // AC1: every session ends; AC9: replaces the lock before it; AC3 / AC4: only a permanent
  // lock hands the servers on.
  async suspend(
    userId: bigint,
    req: SuspensionRequest,
  ): Promise<SuspensionDone | undefined> {
    const now = this.clock.now();
    const before = await this.users.findById(userId);
    if (!before) return undefined;
    const until = suspensionEnd(req.duration, now);
    await this.users.suspend(userId, {
      suspendedAt: now,
      suspendedUntil: until,
      suspensionReason: req.reason,
      suspensionMessage: req.message,
    });
    await this.sessions.revokeOthers(userId, null, 'suspended');
    const servers = until ? [] : await this.lifecycle.passOn(userId);
    for (const s of servers)
      if (s.heirId)
        await this.audit.record({
          adminId: null,
          actionType: 'SERVER_OWNER_TRANSFER',
          targetType: 'server',
          targetId: s.serverId,
          reportTargetId: req.reportTargetId ?? null,
          details: {
            server_name: s.name,
            from_user_id: userId.toString(),
            to_user_id: s.heirId.toString(),
          },
        });
    return {
      until,
      previousUntil: isSuspended(before, now)
        ? before.suspendedUntil
        : undefined,
      servers,
    };
  }

  // REQ-ADMIN-04 "Mở khóa sớm" (P4-A4.6 #180).
  async unsuspend(userId: bigint) {
    return !!(await this.users.unsuspend(userId, this.clock.now()));
  }
}

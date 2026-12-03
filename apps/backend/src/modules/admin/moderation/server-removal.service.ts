import { Injectable, Logger } from '@nestjs/common';
import {
  ErrorCode,
  type ReportReason,
  type ServerRemovedData,
} from '@nezfocus/shared';
import { AppError } from '../../../common/app-error.js';
import { AuthMailer } from '../../auth/auth-mailer.js';
import { NotificationService } from '../../notifications/notification-service.js';
import { ServerLifecycleService } from '../../servers/server-lifecycle.service.js';
import { ServersRepository } from '../../servers/servers.repository.js';
import { UsersRepository } from '../../users/users.repository.js';

export type ServerRemovalRequest = {
  reason: ReportReason;
  message: string | null;
  confirmName: string; // typed into the dialog
};

// REQ-ADMIN-05 "Gỡ server", from a report (W1) or the server page (P4-A4.7 #181). The caller
// writes its platform_audit_logs row and closes the server's cases (closeRemovedServer).
@Injectable()
export class ServerRemovalService {
  private readonly logger = new Logger(ServerRemovalService.name);

  constructor(
    private readonly servers: ServersRepository,
    private readonly lifecycle: ServerLifecycleService,
    private readonly users: UsersRepository,
    private readonly notifications: NotificationService,
    private readonly mailer: AuthMailer,
  ) {}

  // 40910: renamed since the admin looked (the current name in `errors`); 40001: removed already.
  async remove(serverId: bigint, req: ServerRemovalRequest) {
    const server = await this.servers.findAny(serverId);
    if (!server || server.removedAt) throw removedAlready();
    if (req.confirmName.trim() !== server.name)
      throw new AppError(
        ErrorCode.AdminSubjectChanged,
        'The server name changed',
        { confirm_name: [{ code: 'NAME_CHANGED', message: server.name }] },
      );
    const removed = await this.lifecycle.remove(serverId);
    if (!removed) throw removedAlready();
    const told: ServerRemovedData = {
      server_id: serverId.toString(),
      server_name: server.name,
      reason: req.reason,
      message: req.message,
    };
    await this.tellOwner(server.ownerId, told);
    return {
      ownerId: server.ownerId,
      told,
      members: removed.members,
      ownerDeletedAt: server.deletedAt, // REQ-ADMIN-05: the Owner had deleted it already
    };
  }

  // Not pushed; the same words by email (P1-A6 #196 sends it for real).
  private async tellOwner(ownerId: bigint, told: ServerRemovedData) {
    await this.notifications
      .create(ownerId, 'server_removed', told)
      .catch((err: unknown) =>
        this.logger.error(`server_removed ${ownerId}`, err),
      );
    const owner = await this.users.findById(ownerId);
    if (owner?.email && owner.accountStatus !== 'deleted')
      await this.mailer
        .sendServerRemoved(owner.email, {
          serverName: told.server_name,
          reason: told.reason,
          message: told.message,
        })
        .catch((err: unknown) =>
          this.logger.error(`server_removed email ${ownerId}`, err),
        );
  }
}

const removedAlready = () =>
  new AppError(ErrorCode.ValidationError, 'Invalid request', {
    action: [{ code: 'SERVER_REMOVED', message: 'Already removed' }],
  });

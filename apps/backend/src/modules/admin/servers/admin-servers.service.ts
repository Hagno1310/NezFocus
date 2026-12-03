import { Injectable } from '@nestjs/common';
import {
  AdminReportListQuery,
  ErrorCode,
  SERVER_RESTORE_DAYS,
  type AdminServerActionResult,
  type AdminServerDetail,
  type AdminServerListParams,
  type AdminServerListResponse,
  type AdminServerRemoveBody,
  type AdminServerState,
  type ReportReason,
} from '@nezfocus/shared';
import { AppError } from '../../../common/app-error.js';
import { Clock } from '../../../common/clock.js';
import { KeyValueStore } from '../../../redis/key-value-store.js';
import { serverIconUrl } from '../../attachments/media.js';
import { ReportsService } from '../../safety/reports.service.js';
import { PlatformAuditLog } from '../moderation/platform-audit-log.js';
import { ServerRemovalService } from '../moderation/server-removal.service.js';
import { AdminReportsRepository } from '../reports/admin-reports.repository.js';
import {
  AdminReportsService,
  historyItem,
  suspensionOf,
} from '../reports/admin-reports.service.js';
import { AdminServersRepository } from './admin-servers.repository.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const ACTING_SECONDS = 60;
const BLOCK_ROWS = 100;

const notFound = () => new AppError(ErrorCode.NotFound, 'Unknown server');
const removedAlready = () =>
  new AppError(ErrorCode.Conflict, 'The server has been removed');

type RemovalDetails = { reason?: ReportReason; members_lost?: number };

// REQ-ADMIN-05: the servers of the admin web (W2) and their removal from the server page.
@Injectable()
export class AdminServersService {
  constructor(
    private readonly repo: AdminServersRepository,
    private readonly reportsRepo: AdminReportsRepository,
    private readonly reports: AdminReportsService,
    private readonly decisions: ReportsService,
    private readonly removals: ServerRemovalService,
    private readonly audit: PlatformAuditLog,
    private readonly store: KeyValueStore,
    private readonly clock: Clock,
  ) {}

  async list(p: AdminServerListParams): Promise<AdminServerListResponse> {
    const { rows, total } = await this.repo.page(p);
    return {
      items: rows.map((s) => ({
        id: s.id.toString(),
        name: s.name,
        icon_url: serverIconUrl(s.iconKey),
        owner: {
          id: s.ownerId.toString(),
          username: s.ownerStatus === 'deleted' ? null : s.ownerUsername,
        },
        created_at: s.createdAt.toISOString(),
        member_count: s.memberCount,
        open_reports: s.openReports,
      })),
      total,
      page: p.page,
      page_size: p.page_size,
    };
  }

  async detail(id: bigint): Promise<AdminServerDetail> {
    const row = await this.repo.server(id);
    if (!row) throw notFound();
    const { server: s, owner } = row;
    const now = this.clock.now();
    const restoreUntil = s.deletedAt
      ? new Date(s.deletedAt.getTime() + SERVER_RESTORE_DAYS * DAY_MS)
      : null;
    // Purged after the Owner's delete: gone; after an admin's removal: still readable (A14).
    if (!s.removedAt && restoreUntil && restoreUntil <= now) throw notFound();

    const scoped = (status: 'open' | 'handled') =>
      this.reports.list({
        ...AdminReportListQuery.parse({
          status,
          scope: 'all',
          page_size: BLOCK_ROWS,
        }),
        server: id,
      });
    const [open, handled, logs, channelCount] = await Promise.all([
      scoped('open'),
      scoped('handled'),
      this.reportsRepo.serverHistory(id),
      this.repo.channelCount(id),
    ]);
    const removal = (logs[0]?.log.details ?? {}) as RemovalDetails;
    const state: AdminServerState = s.removedAt
      ? {
          kind: 'removed',
          at: s.removedAt.toISOString(),
          reason: removal.reason ?? null,
        }
      : restoreUntil
        ? { kind: 'owner_deleted', restore_until: restoreUntil.toISOString() }
        : { kind: 'active' };
    return {
      id: id.toString(),
      name: s.name,
      icon_url: serverIconUrl(s.iconKey),
      study: s.template === 'study_server',
      created_at: s.createdAt.toISOString(),
      owner: {
        id: owner.id.toString(),
        username: owner.accountStatus === 'deleted' ? null : owner.username,
        suspension: suspensionOf(owner, now),
      },
      member_count: s.removedAt
        ? (removal.members_lost ?? row.memberCount)
        : row.memberCount,
      channel_count: channelCount,
      state,
      open_reports: open.items,
      open_total: open.total,
      handled_reports: handled.items,
      handled_total: handled.total,
      history: logs.map(historyItem),
    };
  }

  // REQ-ADMIN-05 from the server page: the same removal as from a report (ServerRemovalService),
  // then every open case about it closes with "Server đã bị gỡ" (AC3). One log row.
  async remove(
    adminId: bigint,
    id: bigint,
    body: AdminServerRemoveBody,
  ): Promise<AdminServerActionResult> {
    const key = `admin-server-acting:${id}`;
    if (!(await this.store.setIfAbsent(key, String(adminId), ACTING_SECONDS)))
      throw removedAlready();
    let logId: bigint;
    try {
      const row = await this.repo.server(id);
      if (!row) throw notFound();
      if (row.server.removedAt) throw removedAlready();
      const done = await this.removals
        .remove(id, {
          reason: body.reason,
          message: body.message ?? null,
          confirmName: body.confirm_name,
        })
        .catch((err: unknown) => {
          // Removed between the read above and now (the other admin's log has the details).
          if (err instanceof AppError && err.code === ErrorCode.ValidationError)
            throw removedAlready();
          throw err;
        });
      const closed = await this.decisions.closeRemovedServer(id, adminId);
      logId = await this.audit.record({
        adminId,
        actionType: 'SERVER_REMOVE',
        targetType: 'server',
        targetId: id,
        reportTargetId: null,
        note: body.note ?? null,
        details: {
          user_id: done.ownerId.toString(),
          ...done.told,
          members_lost: done.members,
          owner_deleted_at: done.ownerDeletedAt?.toISOString() ?? null,
          closed_reports: closed,
        },
      });
    } finally {
      await this.store.delete(key);
    }
    return { server: await this.detail(id), log_id: logId.toString() };
  }
}

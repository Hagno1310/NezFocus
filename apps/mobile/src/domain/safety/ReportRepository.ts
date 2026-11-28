import type {
  CreateReportRequest,
  ReportActionRequest,
  ReportListResponse,
  ReportTargetDetail,
} from '@nezfocus/shared';

// REQ-SAFE-01 (S-MOD-02, 08 S-SET-05, CR-28 #43). Errors: ApiError with SRS 11.1 codes.
export interface ReportRepository {
  // 204 also for a re-report still pending (AC10); one key per press (REQ-MSG-09).
  submit(body: CreateReportRequest, idempotencyKey: string): Promise<void>;
  // Server order (pending oldest first); no MANAGE_MESSAGES → empty, so the badge goes.
  list(
    serverId: string,
    query: {
      status: 'open' | 'handled';
      messageId?: string;
      after?: string | null;
    },
  ): Promise<ReportListResponse>;
  get(serverId: string, targetId: string): Promise<ReportTargetDetail>;
  // Returns the handled detail · 40901 when another moderator was first.
  act(
    serverId: string,
    targetId: string,
    body: ReportActionRequest,
  ): Promise<ReportTargetDetail>;
}

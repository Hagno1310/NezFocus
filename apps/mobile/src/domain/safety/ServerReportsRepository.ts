import type {
  ReportActionRequest,
  ReportListResponse,
  ReportTargetDetail,
} from '@nezfocus/shared';

// 08 S-SET-05 (REQ-SAFE-01, CR-28 #43): the server's report queue as one moderator sees it.
export interface ServerReportsRepository {
  // No MANAGE_MESSAGES → empty, open_count 0 (the badge simply disappears).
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

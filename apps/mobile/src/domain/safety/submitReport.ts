import type { CreateReportRequest } from '@nezfocus/shared';

// POST /reports (REQ-SAFE-01). Errors: ApiError with SRS 11.1 codes, or a fetch failure.
export interface ReportSubmitRepository {
  // 204, also for a re-report of a target still pending (AC10) · 40001, 40029, 40401.
  // idempotencyKey: the same press sent twice makes one report (REQ-MSG-09).
  submit(body: CreateReportRequest, idempotencyKey: string): Promise<void>;
}

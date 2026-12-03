import type {
  AdminServerActionResult,
  AdminServerDetail,
  AdminServerListResponse,
  AdminServerRemoveRequest,
  SortDir,
} from '@nezfocus/shared';

// SRS 5.3 GET /admin/servers (REQ-ADMIN-05).
export type ServerListParams = {
  q?: string;
  sort: string;
  dir: SortDir;
  page: number;
  page_size: number;
};

export interface AdminServersRepository {
  list(params: ServerListParams): Promise<AdminServerListResponse>;
  detail(id: string): Promise<AdminServerDetail>;
  // The page as it is after the removal, and the history item that is the receipt.
  remove(
    id: string,
    body: AdminServerRemoveRequest,
  ): Promise<AdminServerActionResult>;
}

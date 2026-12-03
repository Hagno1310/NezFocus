import type { AuditListParams } from '../../domain/audit/auditText';

const all = ['admin', 'audit-logs'] as const;

export const auditKeys = {
  all,
  list: (params: AuditListParams) => [...all, 'list', params] as const,
};

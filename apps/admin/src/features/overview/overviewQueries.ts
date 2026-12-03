import type { AdminOverviewRange } from '@nezfocus/shared';

const all = ['admin', 'overview'] as const;

export const overviewKeys = {
  all,
  range: (range: AdminOverviewRange) => [...all, range] as const,
};

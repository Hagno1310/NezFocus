import type { TFunction } from 'i18next';

// S-ME-04 hàng "Danh sách chặn" (spec 07): "1 người"; nobody blocked, no value.
export const blockedValue = (t: TFunction, count: number) =>
  count ? t('me.blockedCount', { count }) : undefined;

import type { ChannelType } from '@nezfocus/shared';
import type { TFunction } from 'i18next';

// S-SET-09 `category`: the main button says "Tạo danh mục" (frame; spec 08 leaves the text "—").
export const createButtonLabel = (t: TFunction, type: ChannelType) =>
  t(
    type === 'category'
      ? 'servers.channels.createCategory'
      : 'servers.channels.create',
  );

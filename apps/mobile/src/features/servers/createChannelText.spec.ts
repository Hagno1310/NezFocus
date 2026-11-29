import { describe, expect, it } from 'vitest';
import i18next from 'i18next';
import { vi } from '../../shared/i18n/vi';
import { createButtonLabel } from './createChannelText';

const i18n = i18next.createInstance();
void i18n.init({
  resources: { vi: { translation: vi } },
  lng: 'vi',
  interpolation: { escapeValue: false },
});

describe('createButtonLabel (S-SET-09)', () => {
  it('says "Tạo danh mục" when creating a category', () => {
    expect(createButtonLabel(i18n.t, 'category')).toBe('Tạo danh mục');
  });

  it('says "Tạo kênh" for a text or voice channel', () => {
    expect(createButtonLabel(i18n.t, 'text')).toBe('Tạo kênh');
    expect(createButtonLabel(i18n.t, 'voice')).toBe('Tạo kênh');
  });
});

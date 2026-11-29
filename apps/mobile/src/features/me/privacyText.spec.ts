import { describe, expect, it } from 'vitest';
import i18next from 'i18next';
import { en } from '../../shared/i18n/en';
import { vi } from '../../shared/i18n/vi';
import { blockedValue } from './privacyText';

const i18n = i18next.createInstance();
void i18n.init({
  resources: { vi: { translation: vi }, en: { translation: en } },
  lng: 'vi',
  interpolation: { escapeValue: false },
});

describe('blockedValue (S-ME-04 "Danh sách chặn")', () => {
  it('counts people, not a bare number', () => {
    expect(blockedValue(i18n.t, 1)).toBe('1 người');
    expect(blockedValue(i18n.t, 3)).toBe('3 người');
  });

  it('shows no value when nobody is blocked', () => {
    expect(blockedValue(i18n.t, 0)).toBeUndefined();
  });

  it('plurals in English', () => {
    const t = i18n.getFixedT('en');
    expect(blockedValue(t, 1)).toBe('1 person');
    expect(blockedValue(t, 2)).toBe('2 people');
  });
});

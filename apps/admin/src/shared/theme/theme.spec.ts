import { readPreference, resolveTheme, writePreference } from './theme';

const memory = () => {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
};

const broken = {
  getItem: () => {
    throw new Error('SecurityError');
  },
  setItem: () => {
    throw new Error('QuotaExceededError');
  },
  removeItem: () => {
    throw new Error('SecurityError');
  },
};

describe('theme (SRS 4.11, C-42 Giao diện)', () => {
  it('follows the system until a theme is chosen, and remembers the choice', () => {
    const storage = memory();
    expect(readPreference(storage)).toBe('system');
    writePreference('dark', storage);
    expect(readPreference(storage)).toBe('dark');
    writePreference('system', storage);
    expect(readPreference(storage)).toBe('system');
  });

  it('resolves "Theo hệ thống" from the system setting', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
  });

  it('a storage that throws does not break the page', () => {
    expect(readPreference(broken)).toBe('system');
    expect(() => writePreference('dark', broken)).not.toThrow();
  });

  it('ignores a value it did not write', () => {
    const storage = memory();
    storage.setItem('nezfocus-admin-theme', 'sepia');
    expect(readPreference(storage)).toBe('system');
  });
});

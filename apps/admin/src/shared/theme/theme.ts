import { useCallback, useEffect, useSyncExternalStore } from 'react';

// SRS 4.11: two themes following the system, with a switch in the account menu (C-42).
export type ThemePreference = 'system' | 'light' | 'dark';
export type Theme = 'light' | 'dark';

const KEY = 'nezfocus-admin-theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

// Storage can throw (privacy mode, blocked cookies): the switch then lasts until reload.
export function readPreference(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): ThemePreference {
  try {
    const value = storage?.getItem(KEY);
    return value === 'light' || value === 'dark' ? value : 'system';
  } catch {
    return 'system';
  }
}

export function writePreference(
  preference: ThemePreference,
  storage:
    | Pick<Storage, 'setItem' | 'removeItem'>
    | undefined = globalThis.localStorage,
) {
  try {
    if (preference === 'system') storage?.removeItem(KEY);
    else storage?.setItem(KEY, preference);
  } catch {
    // keep it for this page only
  }
}

// The web leads with light (DESIGN.md › Web quản trị); no media query support → light.
export const resolveTheme = (
  preference: ThemePreference,
  systemDark: boolean,
): Theme =>
  preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;

const listeners = new Set<() => void>();
let current: ThemePreference = readPreference();

const systemDark = () =>
  typeof matchMedia === 'function' && matchMedia(DARK_QUERY).matches;

export function applyTheme(preference: ThemePreference = current) {
  document.documentElement.dataset.theme = resolveTheme(
    preference,
    systemDark(),
  );
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTheme() {
  const preference = useSyncExternalStore(subscribe, () => current);

  useEffect(() => {
    applyTheme(preference);
    if (preference !== 'system' || typeof matchMedia !== 'function') return;
    const media = matchMedia(DARK_QUERY);
    const follow = () => applyTheme('system');
    media.addEventListener('change', follow);
    return () => media.removeEventListener('change', follow);
  }, [preference]);

  const setPreference = useCallback((next: ThemePreference) => {
    current = next;
    writePreference(next);
    for (const l of listeners) l();
  }, []);

  return { preference, setPreference };
}

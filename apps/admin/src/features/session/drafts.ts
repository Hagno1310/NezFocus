// REQ-ADMIN-01: a Decision panel's draft survives the session ending in this tab and comes back
// after signing in again, only for the admin who wrote it (spec W4 Q6, A2). sessionStorage is per
// tab, so another tab or a closed browser never sees it. The panel itself is P4-A4.4 (#178).
const PREFIX = 'nezfocus-admin-draft:';

type Kept = { admin_id: string; value: unknown };

const open = new Map<string, () => unknown>();

// The panel registers while mounted; the getter returns null when nothing is chosen yet.
export function registerDraft(key: string, current: () => unknown) {
  open.set(key, current);
  return () => {
    if (open.get(key) === current) open.delete(key);
  };
}

// Called as the session ends, before the page unmounts.
export function keepDrafts(adminId: string) {
  for (const [key, current] of open) {
    const value = current();
    if (value == null) continue;
    const kept: Kept = { admin_id: adminId, value };
    sessionStorage.setItem(PREFIX + key, JSON.stringify(kept));
  }
}

// One-shot: read and removed, whoever asks.
export function takeDraft<T>(key: string, adminId: string): T | null {
  const raw = sessionStorage.getItem(PREFIX + key);
  if (raw == null) return null;
  sessionStorage.removeItem(PREFIX + key);
  const kept = parse(raw);
  return kept?.admin_id === adminId ? (kept.value as T) : null;
}

export function discardDraftsNotOf(adminId: string) {
  const keys = Array.from({ length: sessionStorage.length }, (_, i) =>
    sessionStorage.key(i),
  );
  for (const key of keys) {
    if (!key?.startsWith(PREFIX)) continue;
    if (parse(sessionStorage.getItem(key))?.admin_id !== adminId)
      sessionStorage.removeItem(key);
  }
}

function parse(raw: string | null): Kept | null {
  try {
    return raw ? (JSON.parse(raw) as Kept) : null;
  } catch {
    return null;
  }
}

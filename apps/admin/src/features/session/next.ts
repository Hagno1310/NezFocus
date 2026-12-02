// Spec W4 › URL: `next` takes only a path of this web (one leading "/", no "//", no scheme);
// anything else signs in to the overview (REQ-ADMIN-01 AC7). Browsers read "/\" as "//".
export function safeNext(raw: string | null): string {
  if (!raw || !raw.startsWith('/')) return '/';
  if (raw.startsWith('//') || raw.startsWith('/\\')) return '/';
  if (raw === '/login' || raw.startsWith('/login?')) return '/';
  return raw;
}

export const loginPath = (next: string) =>
  next === '/' ? '/login' : `/login?next=${encodeURIComponent(next)}`;

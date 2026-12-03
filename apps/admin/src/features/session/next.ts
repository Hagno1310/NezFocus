const HERE = 'http://nezfocus.invalid';

// Spec W4 › URL: `next` takes only a path of this web (one leading "/", no "//", no scheme);
// anything else signs in to the overview (REQ-ADMIN-01 AC7). Browsers read "/\" as "//" and drop
// tabs / newlines inside a URL, so "/\t/evil.example" would also leave the site.
export function safeNext(raw: string | null): string {
  if (!raw || !raw.startsWith('/')) return '/';
  if ([...raw].some((c) => c < ' ' || c === '\u007f' || c === '\\')) return '/';
  if (raw.startsWith('//')) return '/';
  if (new URL(raw, HERE).origin !== HERE) return '/';
  if (raw === '/login' || raw.startsWith('/login?')) return '/';
  return raw;
}

export const loginPath = (next: string) =>
  next === '/' ? '/login' : `/login?next=${encodeURIComponent(next)}`;

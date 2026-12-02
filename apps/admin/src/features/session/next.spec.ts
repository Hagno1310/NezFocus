import { loginPath, safeNext } from './next';

describe('safeNext (REQ-ADMIN-01 AC7)', () => {
  it.each([
    ['/reports/52', '/reports/52'],
    ['/users?q=khanh&page=2', '/users?q=khanh&page=2'],
    ['/', '/'],
  ])('keeps the web path %s', (raw, path) => {
    expect(safeNext(raw)).toBe(path);
  });

  it.each([
    null,
    '',
    'https://evil.example',
    '//evil.example',
    '/\\evil.example',
    '/\t/evil.example',
    '/\n/evil.example',
    '/reports\\..\\..\\evil',
    'javascript:alert(1)',
    'reports/52',
    '/login',
    '/login?next=/users',
  ])('falls back to / for %s', (raw) => {
    expect(safeNext(raw)).toBe('/');
  });
});

describe('loginPath', () => {
  it('carries the page being left', () => {
    expect(loginPath('/reports/52?tab=dm')).toBe(
      '/login?next=%2Freports%2F52%3Ftab%3Ddm',
    );
  });

  it('adds no next for the overview', () => {
    expect(loginPath('/')).toBe('/login');
  });
});

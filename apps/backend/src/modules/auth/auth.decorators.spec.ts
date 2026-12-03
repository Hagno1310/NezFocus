import { describe, expect, it } from 'vitest';
import { requestLocale } from './auth.decorators.js';

describe('requestLocale (SRS 5.2 Accept-Language)', () => {
  it.each([
    ['en', 'en'],
    ['en-US,en;q=0.9', 'en'],
    ['vi', 'vi'],
    ['fr', undefined],
    ['', undefined],
    [undefined, undefined],
  ])('%s → %s', (header, locale) => {
    expect(requestLocale(header)).toBe(locale);
  });
});

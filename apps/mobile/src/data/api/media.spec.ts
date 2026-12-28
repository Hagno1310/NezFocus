import { describe, expect, it, vi } from 'vitest';
import { mediaUri } from './media';

vi.mock('./index', () => ({ apiBaseUrl: 'https://api.test/api/v1' }));

describe('mediaUri', () => {
  it('puts the API address before a media path only', () => {
    expect(mediaUri('/media/1.webp')).toBe(
      'https://api.test/api/v1/media/1.webp',
    );
    expect(mediaUri('https://cdn.test/a.png')).toBe('https://cdn.test/a.png');
    expect(mediaUri('file:///a.png')).toBe('file:///a.png');
    expect(mediaUri(null)).toBeNull();
  });

  it('leaves a bundled image of a release build alone', () => {
    expect(mediaUri('assets_welcome_binh')).toBe('assets_welcome_binh');
  });
});

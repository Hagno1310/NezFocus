import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Avatar, mediaSrc, ServerIcon } from './Avatar';

afterEach(cleanup);

describe('mediaSrc (SRS 5.3: media paths are relative to /api/v1)', () => {
  it('puts /api/v1 in front of a /media path', () => {
    expect(mediaSrc('/media/avatars/9/256.webp')).toBe(
      '/api/v1/media/avatars/9/256.webp',
    );
  });

  it('leaves a path that already has /api/v1, and a full URL, as they are', () => {
    expect(mediaSrc('/api/v1/media/a.webp')).toBe('/api/v1/media/a.webp');
    expect(mediaSrc('https://x.test/a.webp')).toBe('https://x.test/a.webp');
  });
});

describe('Avatar / ServerIcon', () => {
  it('load the picture through the API', () => {
    const { container } = render(
      <>
        <Avatar name="An" size={40} src="/media/avatars/9/256.webp" />
        <ServerIcon name="K22" size={40} src="/media/server-icons/7/256.webp" />
      </>,
    );
    const srcs = [...container.querySelectorAll('img')].map((i) =>
      i.getAttribute('src'),
    );
    expect(srcs).toEqual([
      '/api/v1/media/avatars/9/256.webp',
      '/api/v1/media/server-icons/7/256.webp',
    ]);
  });
});

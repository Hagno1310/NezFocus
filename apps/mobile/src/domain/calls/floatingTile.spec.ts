import { describe, expect, it } from 'vitest';
import { nearestCorner, nextCorner } from './floatingTile';

const area = { width: 400, height: 800 };

describe('ô nổi (spec 09 › Tương tác, CR-25 #7)', () => {
  it.each([
    [{ x: 10, y: 10 }, 'top-left'],
    [{ x: 300, y: 50 }, 'top-right'],
    [{ x: 250, y: 500 }, 'bottom-right'],
    [{ x: 20, y: 700 }, 'bottom-left'],
  ] as const)('released with its centre at %o → %s', (centre, corner) => {
    expect(nearestCorner(centre, area)).toBe(corner);
  });

  it('"Đổi góc" goes to the next corner clockwise', () => {
    expect(nextCorner('top-left')).toBe('top-right');
    expect(nextCorner('top-right')).toBe('bottom-right');
    expect(nextCorner('bottom-right')).toBe('bottom-left');
    expect(nextCorner('bottom-left')).toBe('top-left');
  });
});

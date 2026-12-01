import { describe, expect, it } from 'vitest';
import { cornerSpot, nearestCorner, nextCorner } from './floatingTile';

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

  it('a corner is the tile 16 from the side edges, between the top and bottom bounds', () => {
    const bounds = { width: 400, edge: 16, top: 100, bottom: 600 };
    const tile = { width: 96, height: 128 };
    expect(cornerSpot('top-left', tile, bounds)).toEqual({ x: 16, y: 100 });
    expect(cornerSpot('top-right', tile, bounds)).toEqual({ x: 288, y: 100 });
    expect(cornerSpot('bottom-left', tile, bounds)).toEqual({ x: 16, y: 472 });
    expect(cornerSpot('bottom-right', tile, bounds)).toEqual({
      x: 288,
      y: 472,
    });
  });
});

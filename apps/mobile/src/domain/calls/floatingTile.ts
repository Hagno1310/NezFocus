export type Corner = 'top-left' | 'top-right' | 'bottom-right' | 'bottom-left';

const CLOCKWISE: Corner[] = [
  'top-left',
  'top-right',
  'bottom-right',
  'bottom-left',
];

export const nextCorner = (c: Corner) =>
  CLOCKWISE[(CLOCKWISE.indexOf(c) + 1) % CLOCKWISE.length]!;

// Released: the corner of the quarter its centre is in.
export function nearestCorner(
  centre: { x: number; y: number },
  area: { width: number; height: number },
): Corner {
  'worklet';
  const top = centre.y < area.height / 2;
  const left = centre.x < area.width / 2;
  return top
    ? left
      ? 'top-left'
      : 'top-right'
    : left
      ? 'bottom-left'
      : 'bottom-right';
}

// Where a tile sits in a corner: `edge` from the sides, its top at `top` or its bottom at `bottom`.
export function cornerSpot(
  c: Corner,
  tile: { width: number; height: number },
  bounds: { width: number; edge: number; top: number; bottom: number },
): { x: number; y: number } {
  'worklet';
  return {
    x: c.endsWith('left')
      ? bounds.edge
      : bounds.width - bounds.edge - tile.width,
    y: c.startsWith('top') ? bounds.top : bounds.bottom - tile.height,
  };
}

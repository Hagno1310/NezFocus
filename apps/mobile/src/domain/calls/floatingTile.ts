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

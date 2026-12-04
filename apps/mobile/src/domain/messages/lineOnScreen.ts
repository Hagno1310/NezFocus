// Vertical extent in window coordinates (`measureInWindow`).
export type Span = { y: number; height: number };

// S-HOME-01 `new-messages`: the strip shows while the line is off screen. Shown = ≥ 50% inside
// the list, the threshold the list's viewability uses (SRS 7.3.3).
export function lineOnScreen(line: Span, list: Span): boolean {
  if (line.height <= 0) return false;
  const top = Math.max(line.y, list.y);
  const bottom = Math.min(line.y + line.height, list.y + list.height);
  return bottom - top >= line.height / 2;
}

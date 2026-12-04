import { describe, expect, it } from 'vitest';
import { lineOnScreen } from './lineOnScreen';

// The list fills y 100…700 of the window; the line is 20 tall.
const list = { y: 100, height: 600 };

describe('S-HOME-01 `new-messages`: lineOnScreen', () => {
  it('inside the list: on screen, no strip', () => {
    expect(lineOnScreen({ y: 600, height: 20 }, list)).toBe(true);
  });

  it('above or below the list (many arrived meanwhile): off screen, strip', () => {
    expect(lineOnScreen({ y: 40, height: 20 }, list)).toBe(false);
    expect(lineOnScreen({ y: 720, height: 20 }, list)).toBe(false);
  });

  it('half shown counts as shown, as for viewability (SRS 7.3.3)', () => {
    expect(lineOnScreen({ y: 90, height: 20 }, list)).toBe(true);
    expect(lineOnScreen({ y: 89, height: 20 }, list)).toBe(false);
    expect(lineOnScreen({ y: 690, height: 20 }, list)).toBe(true);
    expect(lineOnScreen({ y: 691, height: 20 }, list)).toBe(false);
  });

  it('not laid out (height 0): off screen', () => {
    expect(lineOnScreen({ y: 300, height: 0 }, list)).toBe(false);
  });
});

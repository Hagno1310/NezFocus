import { demoShiftDays, fixed } from './fixture-time.js';

describe('fixture time (#305)', () => {
  it("moves the frames' 19/10/2026 to yesterday in Vietnam", () => {
    // 21/12 00:30 in Vietnam is still 20/12 in UTC: the local day decides.
    const now = new Date('2026-12-20T17:30:00Z');
    const shift = demoShiftDays(now);
    expect(shift).toBe(62);
    expect(fixed(shift, '2026-10-19T21:40:00+07:00').toISOString()).toBe(
      '2026-12-20T14:40:00.000Z',
    );
  });

  it("leaves the dev seed on the frames' dates", () => {
    expect(fixed(undefined, '2026-10-18T20:10:00+07:00').toISOString()).toBe(
      '2026-10-18T13:10:00.000Z',
    );
  });
});

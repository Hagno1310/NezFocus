import { localDayOf } from './report-day.js';

const HCM = 'Asia/Ho_Chi_Minh'; // UTC+7, no DST

describe('localDayOf (REQ-SAFE-01: 20 reports per day in user_settings.timezone)', () => {
  it('the day runs from local 00:00 to the next local 00:00', () => {
    // 23:50 on 18/10 in Hồ Chí Minh.
    expect(localDayOf(new Date('2026-10-18T16:50:00Z'), HCM)).toEqual({
      start: new Date('2026-10-17T17:00:00Z'),
      end: new Date('2026-10-18T17:00:00Z'),
    });
  });

  it('00:05 local belongs to the new day', () => {
    expect(localDayOf(new Date('2026-10-18T17:05:00Z'), HCM).start).toEqual(
      new Date('2026-10-18T17:00:00Z'),
    );
  });

  it('a DST day is 23 hours long', () => {
    const day = localDayOf(
      new Date('2026-03-08T12:00:00Z'),
      'America/New_York',
    );
    expect(day.start).toEqual(new Date('2026-03-08T05:00:00Z'));
    expect(day.end).toEqual(new Date('2026-03-09T04:00:00Z'));
  });
});

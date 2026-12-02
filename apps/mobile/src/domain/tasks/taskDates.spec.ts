import { describe, expect, it } from 'vitest';
import { dueAtOf, quickDays, taskMeta, whenOf, zonedMoment } from './taskDates';

// Spec 05 › Dữ liệu mẫu: Chủ Nhật 18/10/2026, 20:12 in Hà Nội (UTC+7).
const TZ = 'Asia/Ho_Chi_Minh';
const NOW = Date.parse('2026-10-18T13:12:00Z');
const local = (date: string, time: string) =>
  new Date(Date.parse(`${date}T${time}:00+07:00`)).toISOString();

describe('whenOf (spec 05 › Thời gian)', () => {
  it.each([
    [local('2026-10-18', '21:00'), { kind: 'today' }, '21:00'],
    [local('2026-10-19', '23:59'), { kind: 'tomorrow' }, '23:59'],
    [
      local('2026-10-23', '23:59'),
      { kind: 'weekday', weekday: 5, date: '23/10' },
      '23:59',
    ],
    [
      local('2026-10-25', '08:00'),
      { kind: 'weekday', weekday: 0, date: '25/10' },
      '08:00',
    ],
    [local('2026-11-05', '23:59'), { kind: 'date', date: '05/11' }, '23:59'],
    [
      local('2027-01-05', '09:00'),
      { kind: 'date', date: '05/01/2027' },
      '09:00',
    ],
  ])('%s', (iso, day, time) => {
    expect(whenOf(iso, NOW, TZ)).toEqual({ day, time });
  });

  it('a day gone by is "Hôm nay" or dd/MM, never a weekday', () => {
    expect(whenOf(local('2026-10-17', '22:05'), NOW, TZ, true)).toEqual({
      day: { kind: 'date', date: '17/10' },
      time: '22:05',
    });
    expect(whenOf(local('2026-10-18', '19:00'), NOW, TZ, true).day).toEqual({
      kind: 'today',
    });
    expect(whenOf(local('2025-12-30', '10:00'), NOW, TZ, true).day).toEqual({
      kind: 'date',
      date: '30/12/2025',
    });
  });

  it('the day turns over at the user’s midnight, not UTC', () => {
    // 00:30 on the 19th in Hà Nội is still the 18th in UTC.
    expect(whenOf(local('2026-10-19', '00:30'), NOW, TZ).day).toEqual({
      kind: 'tomorrow',
    });
  });
});

describe('taskMeta (C-12 dòng phụ)', () => {
  const task = (over: Partial<Parameters<typeof taskMeta>[0]>) => ({
    status: 'todo' as const,
    due_at: null,
    completed_at: null,
    updated_at: local('2026-10-18', '20:00'),
    ...over,
  });

  it('no deadline → "Không hạn"', () => {
    expect(taskMeta(task({}), NOW, TZ)).toEqual({ kind: 'none' });
  });

  it('overdue earlier today → "Quá hạn · Hôm nay · 19:00"', () => {
    expect(
      taskMeta(task({ due_at: local('2026-10-18', '19:00') }), NOW, TZ),
    ).toEqual({
      kind: 'overdue',
      when: { day: { kind: 'today' }, time: '19:00' },
    });
  });

  it('overdue on a past day → "Quá hạn · 16/10 · 23:59"', () => {
    expect(
      taskMeta(task({ due_at: local('2026-10-16', '23:59') }), NOW, TZ),
    ).toEqual({
      kind: 'overdue',
      when: { day: { kind: 'date', date: '16/10' }, time: '23:59' },
    });
  });

  it('a done task is never overdue: "Xong · {when it was done}"', () => {
    expect(
      taskMeta(
        task({
          status: 'done',
          due_at: local('2026-10-15', '23:59'),
          completed_at: local('2026-10-15', '21:40'),
        }),
        NOW,
        TZ,
      ),
    ).toEqual({
      kind: 'done',
      when: { day: { kind: 'date', date: '15/10' }, time: '21:40' },
    });
  });

  it('a future deadline', () => {
    expect(
      taskMeta(task({ due_at: local('2026-10-18', '21:00') }), NOW, TZ),
    ).toEqual({ kind: 'due', when: { day: { kind: 'today' }, time: '21:00' } });
  });
});

describe('deadline sheet (S-TASK-03 `deadline-sheet`)', () => {
  it('"Thứ 6 tới" is the first Friday after today', () => {
    expect(quickDays(NOW, TZ)).toEqual({
      today: '2026-10-18',
      tomorrow: '2026-10-19',
      friday: '2026-10-23',
    });
    // On a Friday, the next one.
    const friday = Date.parse('2026-10-23T03:00:00Z');
    expect(quickDays(friday, TZ).friday).toBe('2026-10-30');
  });

  it('a local day and time become the UTC moment', () => {
    expect(new Date(zonedMoment('2026-10-23', '23:59', TZ)).toISOString()).toBe(
      '2026-10-23T16:59:00.000Z',
    );
    expect(dueAtOf({ date: '2026-10-23', time: '23:59' }, TZ)).toBe(
      '2026-10-23T16:59:00.000Z',
    );
  });

  it('works across a DST change', () => {
    // Berlin leaves summer time on 25/10/2026.
    expect(
      new Date(
        zonedMoment('2026-10-26', '09:00', 'Europe/Berlin'),
      ).toISOString(),
    ).toBe('2026-10-26T08:00:00.000Z');
    expect(
      new Date(
        zonedMoment('2026-10-24', '09:00', 'Europe/Berlin'),
      ).toISOString(),
    ).toBe('2026-10-24T07:00:00.000Z');
  });
});

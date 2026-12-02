import { describe, expect, it } from 'vitest';
import { passedReminders, reminderAt } from './task-reminders.js';

const due = new Date('2026-10-18T11:00:00.000Z'); // 18:00 in Vietnam
const at = (iso: string) => new Date(iso);
const none = { reminded24hAt: null, reminded2hAt: null };

describe('reminderAt (REQ-STUDY-06 nhắc hạn)', () => {
  it('AC1: 16:00 for an 18:00 deadline is the 2-hour reminder', () => {
    const now = at('2026-10-18T09:00:00.000Z');
    expect(reminderAt({ dueAt: due, ...none }, now)).toEqual({
      send: '2h',
      mark: { reminded24hAt: now, reminded2hAt: now },
    });
  });

  it('24 hours before is the 24-hour reminder; the 2-hour one waits', () => {
    const now = at('2026-10-17T11:00:00.000Z');
    expect(reminderAt({ dueAt: due, ...none }, now)).toEqual({
      send: '24h',
      mark: { reminded24hAt: now },
    });
  });

  it('nothing before the 24-hour mark, nothing twice, nothing once it is due', () => {
    expect(
      reminderAt({ dueAt: due, ...none }, at('2026-10-17T10:59:00.000Z')),
    ).toBeNull();
    const sent = at('2026-10-17T11:00:00.000Z');
    expect(
      reminderAt(
        { dueAt: due, reminded24hAt: sent, reminded2hAt: null },
        at('2026-10-17T12:00:00.000Z'),
      ),
    ).toBeNull();
    expect(reminderAt({ dueAt: due, ...none }, due)).toBeNull();
  });

  it('a mark missed by more than 30 minutes (board off, backend down) is only marked', () => {
    const now = at('2026-10-17T20:00:00.000Z'); // 9 hours after the 24-hour mark
    expect(reminderAt({ dueAt: due, ...none }, now)).toEqual({
      send: null,
      mark: { reminded24hAt: now },
    });
  });
});

describe('passedReminders (spec 05: hạn dưới 2 giờ khi tạo)', () => {
  it('marks the reminders already behind a new deadline so only future ones go out', () => {
    const now = at('2026-10-18T09:30:00.000Z'); // 1 h 30 before
    expect(passedReminders(due, now)).toEqual({
      reminded24hAt: now,
      reminded2hAt: now,
    });
    const morning = at('2026-10-18T01:00:00.000Z'); // 10 hours before
    expect(passedReminders(due, morning)).toEqual({
      reminded24hAt: morning,
      reminded2hAt: null,
    });
    expect(passedReminders(null, now)).toEqual(none);
  });
});

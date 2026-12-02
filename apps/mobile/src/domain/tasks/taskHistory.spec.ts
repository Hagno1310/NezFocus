import type { TaskHistoryEntry } from '@nezfocus/shared';
import { describe, expect, it } from 'vitest';
import {
  historyDays,
  historyDue,
  historyLine,
  historyStamp,
  removedBy,
} from './taskHistory';

const TZ = 'Asia/Ho_Chi_Minh';
// Spec 05 › Quy ước chung: sample day Sunday 18/10/2026, 20:12 (UTC+7).
const NOW = Date.parse('2026-10-18T13:12:00Z');

const person = (id: string, name: string | null) => ({
  id,
  username: name && `${name.toLowerCase()}.x`,
  display_name: name,
  avatar: null,
});
const AN = person('1', 'An');
const BINH = person('2', 'Bình');
const base = (actor: ReturnType<typeof person> | null, at: string) => ({
  id: '99',
  actor,
  created_at: at,
});

describe('historyDue (chốt #32: "dd/MM" at 23:59, else "dd/MM · HH:mm")', () => {
  it('drops the time at 23:59', () => {
    expect(historyDue('2026-10-23T16:59:00Z', NOW, TZ)).toBe('23/10');
  });
  it('keeps any other time', () => {
    expect(historyDue('2026-10-23T02:00:00Z', NOW, TZ)).toBe('23/10 · 09:00');
  });
  it('writes the year when it is not this one', () => {
    expect(historyDue('2027-01-05T16:59:00Z', NOW, TZ)).toBe('05/01/2027');
  });
});

describe('historyLine: who is "Bạn" / "bạn" (05 › Dữ liệu nhất quán)', () => {
  it('names the actor, or me', () => {
    const e: TaskHistoryEntry = {
      ...base(BINH, '2026-10-15T15:30:00Z'),
      action: 'created',
    };
    expect(historyLine(e, '1', NOW, TZ)).toEqual({
      kind: 'created',
      actor: { me: false, name: 'Bình' },
    });
    expect(historyLine(e, '2', NOW, TZ)).toEqual({
      kind: 'created',
      actor: { me: true },
    });
  });

  it('a deleted account or an unknown actor has no name', () => {
    const e: TaskHistoryEntry = {
      ...base(null, '2026-10-15T15:30:00Z'),
      action: 'description_changed',
    };
    expect(historyLine(e, '1', NOW, TZ)).toEqual({
      kind: 'description',
      actor: { me: false, name: null },
    });
  });

  it('an assignee added by someone else is "đã thêm", by themself "đã tự nhận việc"', () => {
    const added = (actor: typeof AN) =>
      historyLine(
        {
          ...base(actor, '2026-10-17T14:40:00Z'),
          action: 'assignee_added',
          user: AN,
        },
        '1',
        NOW,
        TZ,
      );
    expect(added(BINH)).toEqual({
      kind: 'added',
      actor: { me: false, name: 'Bình' },
      user: { me: true },
    });
    expect(added(AN)).toEqual({ kind: 'self-added', actor: { me: true } });
  });

  it('removed: by someone, by themself, or because they left the server', () => {
    const removed = (actor: typeof AN, left_server = false) =>
      historyLine(
        {
          ...base(actor, '2026-10-18T13:12:00Z'),
          action: 'assignee_removed',
          user: AN,
          left_server,
        },
        '2',
        NOW,
        TZ,
      );
    expect(removed(BINH)).toEqual({
      kind: 'removed',
      actor: { me: true },
      user: { me: false, name: 'An' },
    });
    expect(removed(AN)).toEqual({
      kind: 'left-task',
      actor: { me: false, name: 'An' },
    });
    expect(removed(AN, true)).toEqual({
      kind: 'left-server',
      user: { me: false, name: 'An' },
    });
  });

  it('deadline set, changed, cleared', () => {
    const due = (old: string | null, now: string | null) =>
      historyLine(
        {
          ...base(BINH, '2026-10-18T13:05:00Z'),
          action: 'due_changed',
          old,
          new: now,
        },
        '1',
        NOW,
        TZ,
      );
    const bob = { me: false, name: 'Bình' };
    expect(due(null, '2026-10-20T16:59:00Z')).toEqual({
      kind: 'due-set',
      actor: bob,
      due: '20/10',
    });
    expect(due('2026-10-20T16:59:00Z', '2026-10-23T16:59:00Z')).toEqual({
      kind: 'due-changed',
      actor: bob,
      from: '20/10',
      to: '23/10',
    });
    // Only the time changed: both sides keep it.
    expect(due('2026-10-23T16:59:00Z', '2026-10-23T13:00:00Z')).toEqual({
      kind: 'due-changed',
      actor: bob,
      from: '23/10',
      to: '23/10 · 20:00',
    });
    expect(due('2026-10-20T16:59:00Z', null)).toEqual({
      kind: 'due-cleared',
      actor: bob,
    });
  });

  it('title and status carry their values; "deleted" is not a line', () => {
    expect(
      historyLine(
        {
          ...base(BINH, '2026-10-16T02:10:00Z'),
          action: 'title_changed',
          old: 'Báo cáo giữa kỳ',
          new: 'Nộp báo cáo giữa kỳ',
        },
        '1',
        NOW,
        TZ,
      ),
    ).toEqual({
      kind: 'title',
      actor: { me: false, name: 'Bình' },
      title: 'Nộp báo cáo giữa kỳ',
    });
    expect(
      historyLine(
        {
          ...base(AN, '2026-10-16T02:10:00Z'),
          action: 'status_changed',
          old: 'todo',
          new: 'done',
        },
        '1',
        NOW,
        TZ,
      ),
    ).toEqual({
      kind: 'status',
      actor: { me: true },
      from: 'todo',
      to: 'done',
    });
    expect(
      historyLine(
        { ...base(AN, '2026-10-16T02:10:00Z'), action: 'deleted' },
        '1',
        NOW,
        TZ,
      ),
    ).toBeNull();
  });
});

describe('historyStamp (S-TASK-02 short lines: "20:05" · "Hôm qua" · "16/10")', () => {
  it('today is the time', () => {
    expect(historyStamp('2026-10-18T13:05:00Z', NOW, TZ)).toEqual({
      kind: 'time',
      time: '20:05',
    });
  });
  it('yesterday by the local day, not 24 hours', () => {
    expect(historyStamp('2026-10-16T17:30:00Z', NOW, TZ)).toEqual({
      kind: 'yesterday',
    });
  });
  it('earlier is the date, the year only when not this one', () => {
    expect(historyStamp('2026-10-16T02:12:00Z', NOW, TZ)).toEqual({
      kind: 'date',
      date: '16/10',
    });
    expect(historyStamp('2025-01-05T02:12:00Z', NOW, TZ)).toEqual({
      kind: 'date',
      date: '05/01/2025',
    });
  });
});

describe('historyDays (S-TASK-02 `history`: grouped by day, newest first)', () => {
  it('groups lines under Hôm nay / Hôm qua / dd/MM with their times', () => {
    const at = (iso: string) => ({
      ...base(BINH, iso),
      action: 'description_changed' as const,
    });
    const days = historyDays(
      [
        at('2026-10-18T13:05:00Z'),
        at('2026-10-17T14:40:00Z'),
        at('2026-10-16T02:12:00Z'),
        at('2026-10-16T02:10:00Z'),
      ],
      NOW,
      TZ,
    );
    expect(days.map((d) => [d.day, d.entries.map((e) => e.time)])).toEqual([
      [{ kind: 'today' }, ['20:05']],
      [{ kind: 'yesterday' }, ['21:40']],
      [{ kind: 'date', date: '16/10' }, ['09:12', '09:10']],
    ]);
  });
});

describe('removedBy (edge `removed-while-viewing`)', () => {
  const task = (ids: string[]) => ({ assignees: ids.map((id) => ({ id })) });
  it('someone else took me off', () => {
    expect(removedBy(task(['1', '2']), task(['2']), '1', '2')).toBe(true);
  });
  it('not when I left myself, or was not on it', () => {
    expect(removedBy(task(['1', '2']), task(['2']), '1', '1')).toBe(false);
    expect(removedBy(task(['2']), task(['2']), '1', '2')).toBe(false);
  });
});

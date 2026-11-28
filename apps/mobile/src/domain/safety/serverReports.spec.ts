import { describe, expect, it } from 'vitest';
import {
  ErrorCode,
  type ReportTargetDetail,
  type ReportTargetSummary,
} from '@nezfocus/shared';
import {
  deleteBox,
  detailActions,
  isAlreadyHandled,
  offersDeleteBox,
  reportTime,
  reportTitle,
} from './serverReports';

// Spec 08 Dữ liệu mẫu P2: now is 20:12, Sunday 18/10/2026, Asia/Ho_Chi_Minh (UTC+7).
const TZ = 'Asia/Ho_Chi_Minh';
const at = (local: string) => new Date(`${local}+07:00`).toISOString();
const NOW = Date.parse(at('2026-10-18T20:12:00'));

const person = (id: string, display_name: string) => ({
  id,
  username: display_name.toLowerCase(),
  display_name,
  avatar: null,
});

const target = (
  over: Partial<ReportTargetSummary> = {},
): ReportTargetSummary => ({
  id: 't1',
  target_type: 'message',
  status: 'open',
  subject: person('k', 'Khánh'),
  channel: { id: 'c', name: 'hoi-dap' },
  message_id: 'm',
  excerpt: 'Bán đề thi giữa kỳ có đáp án 50k, ai cần inbox mình',
  report_count: 2,
  reasons: ['cheating', 'scam'],
  first_reported_at: at('2026-10-18T20:07:00'),
  result: null,
  ...over,
});

const detail = (
  over: Partial<ReportTargetDetail> = {},
): ReportTargetDetail => ({
  ...target(),
  evidence: {
    kind: 'message',
    taken_at: at('2026-10-18T20:07:00'),
    channel: { id: 'c', name: 'hoi-dap' },
    messages: [],
  },
  reports: [],
  message_exists: true,
  profile_changed: null,
  subject_member: { in_server: true, timeout_until: null },
  outranked: false,
  available_actions: ['dismiss', 'delete_message', 'timeout', 'kick', 'ban'],
  ...over,
});

describe('reportTime', () => {
  it('today: "20:05"', () => {
    expect(reportTime(at('2026-10-18T20:05:00'), NOW, TZ)).toBe('20:05');
  });

  it('an evidence message from another day: "16/10 15:38", like the snapshot line', () => {
    expect(reportTime(at('2026-10-16T15:38:00'), NOW, TZ)).toBe('16/10 15:38');
  });
});

describe('reportTitle', () => {
  it('a profile: "Hồ sơ của Nam"', () => {
    const nam = target({ target_type: 'user', channel: null });
    expect(reportTitle(nam, true)).toEqual({ key: 'profileOf', channel: null });
  });

  it('a message in the list: "Tin nhắn của Khánh · #hoi-dap"', () => {
    expect(reportTitle(target(), true)).toEqual({
      key: 'messageIn',
      channel: 'hoi-dap',
    });
  });

  it('a message on its detail, or in a channel no longer named: "Tin nhắn của Khánh"', () => {
    expect(reportTitle(target(), false)).toEqual({
      key: 'messageOf',
      channel: null,
    });
    expect(reportTitle(target({ channel: null }), true)).toEqual({
      key: 'messageOf',
      channel: null,
    });
  });
});

describe('detailActions', () => {
  it('`evidence`: "Xử lý Khánh", "Bỏ qua", "Xóa tin nhắn"', () => {
    expect(detailActions(detail(), NOW)).toEqual({
      person: ['timeout', 'kick', 'ban'],
      dismiss: true,
      deleteMessage: true,
      outranked: false,
    });
  });

  it('act-sheet: only what the API allows (permission and hierarchy)', () => {
    const d = detail({
      available_actions: ['dismiss', 'delete_message', 'timeout'],
    });
    expect(detailActions(d, NOW).person).toEqual(['timeout']);
  });

  it('a person already timed out: "Đổi thời hạn tạm khóa ›", no "Gỡ tạm khóa"', () => {
    const d = detail({
      subject_member: {
        in_server: true,
        timeout_until: at('2026-10-18T21:12:00'),
      },
    });
    expect(detailActions(d, NOW).person).toEqual([
      'changeTimeout',
      'kick',
      'ban',
    ]);
  });

  it('role level or above: no "Xử lý", the outranked line instead', () => {
    const d = detail({
      outranked: true,
      available_actions: ['dismiss', 'delete_message'],
    });
    expect(detailActions(d, NOW)).toMatchObject({
      person: [],
      outranked: true,
    });
  });

  it('`member-status` gone: no "Xử lý", no outranked line', () => {
    const d = detail({
      subject_member: { in_server: false, timeout_until: null },
      available_actions: ['dismiss', 'delete_message'],
    });
    expect(detailActions(d, NOW)).toMatchObject({
      person: [],
      outranked: false,
    });
  });

  it('`message-gone`: no "Xóa tin nhắn"', () => {
    const d = detail({
      message_exists: false,
      available_actions: ['dismiss', 'timeout', 'kick', 'ban'],
    });
    expect(detailActions(d, NOW)).toMatchObject({
      dismiss: true,
      deleteMessage: false,
    });
  });

  it('handled: no buttons at all', () => {
    expect(detailActions(detail({ available_actions: [] }), NOW)).toEqual({
      person: [],
      dismiss: false,
      deleteMessage: false,
      outranked: false,
    });
  });
});

describe('"Xóa cả tin bị báo cáo" (`*-from-report`, CR-18 #5)', () => {
  it('only on a message that still exists', () => {
    expect(offersDeleteBox(detail())).toBe(true);
    expect(offersDeleteBox(detail({ message_exists: false }))).toBe(false);
    expect(
      offersDeleteBox(
        detail({ target_type: 'user', message_id: null, message_exists: null }),
      ),
    ).toBe(false);
  });

  it('ticked by default; the moderator may untick it', () => {
    expect(deleteBox(0, true)).toEqual({ checked: true, locked: false });
    expect(deleteBox(0, false)).toEqual({ checked: false, locked: false });
  });

  it('ban "1 ngày qua" / "7 ngày qua" already deletes it: ticked and `locked`', () => {
    expect(deleteBox(1, false)).toEqual({ checked: true, locked: true });
    expect(deleteBox(7, true)).toEqual({ checked: true, locked: true });
  });
});

describe('isAlreadyHandled', () => {
  it('40901 from another moderator → `handled-by-other`, not an error', () => {
    expect(isAlreadyHandled({ code: ErrorCode.Conflict })).toBe(true);
    expect(isAlreadyHandled({ code: ErrorCode.NotFound })).toBe(false);
    expect(isAlreadyHandled(new TypeError('Network request failed'))).toBe(
      false,
    );
  });
});

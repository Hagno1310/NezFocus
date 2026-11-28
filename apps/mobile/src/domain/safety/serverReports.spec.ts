import { describe, expect, it } from 'vitest';
import i18next from 'i18next';
import {
  ErrorCode,
  type ReportResult,
  type ReportTargetDetail,
  type ReportTargetSummary,
} from '@nezfocus/shared';
import { vi } from '../../shared/i18n/vi';
import {
  countText,
  deleteBox,
  detailActions,
  handledText,
  isAlreadyHandled,
  memberLine,
  offersDeleteBox,
  orderTargets,
  outrankedText,
  pendingLabel,
  pendingSegment,
  personToast,
  resultText,
} from './serverReports';

// Spec 08 Dữ liệu mẫu P2: now is 20:12, Sunday 18/10/2026, Asia/Ho_Chi_Minh (UTC+7).
const TZ = 'Asia/Ho_Chi_Minh';
const at = (local: string) => new Date(`${local}+07:00`).toISOString();
const NOW = Date.parse(at('2026-10-18T20:12:00'));

const i18n = i18next.createInstance();
void i18n.init({
  resources: { vi: { translation: vi } },
  lng: 'vi',
  interpolation: { escapeValue: false },
});
const t = (key: string, params?: Record<string, unknown>): string =>
  (i18n.t as (k: string, p?: object) => string)(key, params);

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

describe('orderTargets', () => {
  it('"Đang chờ": by first report, oldest on top; a new report does not move a row', () => {
    const nam = target({
      id: 'nam',
      first_reported_at: at('2026-10-18T19:40:00'),
      report_count: 1,
    });
    const khanh = target({ id: 'khanh', report_count: 9 });
    expect(orderTargets('open', [khanh, nam]).map((x) => x.id)).toEqual([
      'nam',
      'khanh',
    ]);
  });

  it('"Đã xử lý": last handled on top', () => {
    const handled = (id: string, when: string) =>
      target({
        id,
        status: 'handled',
        result: {
          handled_by: { kind: 'member', user: person('a', 'An') },
          handled_via: 'reports',
          handled_at: at(when),
          actions: [{ type: 'dismiss' }],
        },
      });
    const phuc = handled('phuc', '2026-10-16T16:00:00');
    const mai = handled('mai', '2026-10-16T21:05:00');
    const phong = handled('phong', '2026-10-16T16:30:00');
    expect(
      orderTargets('handled', [phuc, mai, phong]).map((x) => x.id),
    ).toEqual(['mai', 'phong', 'phuc']);
  });
});

describe('countText', () => {
  it('one report: "1 báo cáo · 19:40"', () => {
    const nam = target({
      report_count: 1,
      first_reported_at: at('2026-10-18T19:40:00'),
    });
    expect(countText(t, nam, NOW, TZ)).toBe('1 báo cáo · 19:40');
  });

  it('several: "2 báo cáo · từ 20:07"', () => {
    expect(countText(t, target(), NOW, TZ)).toBe('2 báo cáo · từ 20:07');
  });

  it('another day: "16/10 15:40"', () => {
    const phuc = target({
      report_count: 1,
      first_reported_at: at('2026-10-16T15:40:00'),
    });
    expect(countText(t, phuc, NOW, TZ)).toBe('1 báo cáo · 16/10 15:40');
    expect(countText(t, target(), NOW + 864e5, TZ)).toBe(
      '2 báo cáo · từ 18/10 20:07',
    );
  });
});

const by = (
  who: string | null,
  when: string,
  actions: ReportResult['actions'],
  via: ReportResult['handled_via'] = 'reports',
): ReportResult => ({
  handled_by:
    who === null
      ? { kind: 'admin' }
      : { kind: 'member', user: person(who.toLowerCase(), who) },
  handled_via: via,
  handled_at: at(when),
  actions,
});
const timeout = (level: '1h' | '1d') => ({
  type: 'timeout' as const,
  level,
  timeout_until: at('2026-10-18T21:12:00'),
});

describe('resultText', () => {
  const line = (r: ReportResult, name?: string) =>
    resultText(t, r, { name, now: NOW, timeZone: TZ });

  it('handled rows (spec 08 `handled`), every action, no subject name', () => {
    expect(line(by('An', '2026-10-16T21:05:00', [{ type: 'dismiss' }]))).toBe(
      'An đã bỏ qua · 16/10 21:05',
    );
    expect(
      line(
        by('Bình', '2026-10-16T16:30:00', [
          { type: 'delete_message' },
          timeout('1d'),
        ]),
      ),
    ).toBe('Bình đã xóa tin và tạm khóa 1 ngày · 16/10 16:30');
    expect(
      line(
        by(
          'Tuấn',
          '2026-10-16T16:00:00',
          [{ type: 'delete_message' }],
          'channel',
        ),
      ),
    ).toBe('Tuấn đã xóa tin trong kênh · 16/10 16:00');
    expect(
      line(
        by('An', '2026-10-18T20:12:00', [
          { type: 'delete_message' },
          timeout('1h'),
        ]),
      ),
    ).toBe('An đã xóa tin và tạm khóa 1 giờ · 20:12');
  });

  it('kick and ban, with and without the subject name', () => {
    const kick = by('An', '2026-10-18T20:12:00', [
      { type: 'delete_message' },
      { type: 'kick' },
    ]);
    const ban = by('An', '2026-10-18T20:12:00', [
      { type: 'ban', delete_message_days: 0 },
    ]);
    expect(line(kick)).toBe('An đã xóa tin và mời ra khỏi server · 20:12');
    expect(line(kick, 'Khánh')).toBe(
      'An đã xóa tin và mời Khánh ra khỏi server · 20:12',
    );
    expect(line(ban)).toBe('An đã cấm khỏi server · 20:12');
    expect(line(ban, 'Khánh')).toBe('An đã cấm Khánh · 20:12');
  });

  it('the detail names the person (`user-report-done`)', () => {
    expect(
      line(by('Bình', '2026-10-18T20:10:00', [timeout('1h')]), 'Nam'),
    ).toBe('Bình đã tạm khóa Nam 1 giờ · 20:10');
  });

  it('an admin is "Đội ngũ NezFocus", never by name (v1.10, CR-27)', () => {
    expect(
      line(
        by(null, '2026-10-18T19:46:00', [{ type: 'delete_message' }], 'admin'),
      ),
    ).toBe('Đội ngũ NezFocus đã xóa tin · 19:46');
  });

  it('a deleted account: "Tài khoản đã bị xóa"', () => {
    const r = by('An', '2026-10-18T20:00:00', [{ type: 'dismiss' }]);
    if (r.handled_by.kind === 'member')
      r.handled_by.user = {
        id: 'x',
        username: null,
        display_name: null,
        avatar: null,
      };
    expect(line(r)).toBe('Tài khoản đã bị xóa đã bỏ qua · 20:00');
  });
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

describe('memberLine (`member-status`)', () => {
  it('kicked elsewhere: "Khánh không còn ở server."', () => {
    const d = detail({
      subject_member: { in_server: false, timeout_until: null },
      available_actions: ['dismiss', 'delete_message'],
    });
    expect(memberLine(t, d, NOW, TZ)).toBe('Khánh không còn ở server.');
  });

  it('timed out: "Khánh đang bị tạm khóa tới 21:12"', () => {
    const d = detail({
      subject_member: {
        in_server: true,
        timeout_until: at('2026-10-18T21:12:00'),
      },
    });
    expect(memberLine(t, d, NOW, TZ)).toBe('Khánh đang bị tạm khóa tới 21:12');
  });

  it('a timeout already over, or nothing to say: no line', () => {
    const d = detail({
      subject_member: {
        in_server: true,
        timeout_until: at('2026-10-18T20:00:00'),
      },
    });
    expect(memberLine(t, d, NOW, TZ)).toBeNull();
    expect(memberLine(t, detail(), NOW, TZ)).toBeNull();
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
    expect(outrankedText(t, 'Tuấn')).toBe(
      'Bạn không xử lý được Tuấn vì vai trò của Tuấn ngang hoặc cao hơn bạn.',
    );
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

describe('handledText', () => {
  const handled = detail({
    status: 'handled',
    available_actions: [],
    result: by('Bình', '2026-10-18T20:11:00', [{ type: 'delete_message' }]),
  });

  it('`handled-by-other`: "Báo cáo này đã được xử lý: Bình đã xóa tin · 20:11."', () => {
    expect(
      handledText(t, handled, { byOther: true, now: NOW, timeZone: TZ }),
    ).toBe('Báo cáo này đã được xử lý: Bình đã xóa tin · 20:11.');
  });

  it('opened from "Đã xử lý": the result alone, naming the person', () => {
    const nam = detail({
      target_type: 'user',
      subject: person('n', 'Nam'),
      status: 'handled',
      result: by('Bình', '2026-10-18T20:10:00', [timeout('1h')]),
    });
    expect(
      handledText(t, nam, { byOther: false, now: NOW, timeZone: TZ }),
    ).toBe('Bình đã tạm khóa Nam 1 giờ · 20:10');
  });

  it('a profile target handled by an admin', () => {
    const nam = detail({
      target_type: 'user',
      subject: person('n', 'Nam'),
      status: 'handled',
      result: by(null, '2026-10-18T19:50:00', [{ type: 'dismiss' }], 'admin'),
    });
    expect(
      handledText(t, nam, { byOther: false, now: NOW, timeZone: TZ }),
    ).toBe('Đội ngũ NezFocus đã bỏ qua · 19:50');
  });

  it('still open: nothing', () => {
    expect(
      handledText(t, detail(), { byOther: true, now: NOW, timeZone: TZ }),
    ).toBeNull();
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

describe('personToast', () => {
  const done = (actions: ReportResult['actions']) =>
    by('An', '2026-10-18T20:12:00', actions);

  it('timeout with and without the message', () => {
    expect(
      personToast(
        t,
        'timeout',
        done([{ type: 'delete_message' }, timeout('1h')]),
        'Khánh',
      ),
    ).toBe('Đã xóa tin và tạm khóa Khánh 1 giờ');
    expect(personToast(t, 'timeout', done([timeout('1h')]), 'Khánh')).toBe(
      'Đã tạm khóa Khánh 1 giờ',
    );
  });

  it('kick and ban with and without the message (unticked: as S-SET-03 `done`)', () => {
    expect(
      personToast(
        t,
        'kick',
        done([{ type: 'delete_message' }, { type: 'kick' }]),
        'Khánh',
      ),
    ).toBe('Đã xóa tin và mời Khánh ra khỏi server');
    expect(personToast(t, 'kick', done([{ type: 'kick' }]), 'Khánh')).toBe(
      'Đã mời Khánh ra khỏi server',
    );
    expect(
      personToast(
        t,
        'ban',
        done([
          { type: 'delete_message' },
          { type: 'ban', delete_message_days: 0 },
        ]),
        'Khánh',
      ),
    ).toBe('Đã xóa tin và cấm Khánh');
    expect(
      personToast(
        t,
        'ban',
        done([{ type: 'ban', delete_message_days: 0 }]),
        'Khánh',
      ),
    ).toBe('Đã cấm Khánh');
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

describe('pending counts', () => {
  it('segment "Đang chờ · 2"; none: "Đang chờ"; many: "99+"', () => {
    expect(pendingSegment(t, 2)).toBe('Đang chờ · 2');
    expect(pendingSegment(t, 0)).toBe('Đang chờ');
    expect(pendingSegment(t, 150)).toBe('Đang chờ · 99+');
  });

  it('row label: "Báo cáo, 2 báo cáo đang chờ"', () => {
    expect(pendingLabel(t, 'Báo cáo', 2)).toBe('Báo cáo, 2 báo cáo đang chờ');
    expect(pendingLabel(t, 'Báo cáo', 0)).toBe('Báo cáo');
  });
});

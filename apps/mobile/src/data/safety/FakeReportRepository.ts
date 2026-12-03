import {
  CreateReportRequest,
  ErrorCode,
  REPORTS_PER_DAY,
  TIMEOUT_LEVELS,
  type EvidenceMessage,
  type ReportOutcome,
  type ReportPerson,
  type ReportTargetDetail,
} from '@nezfocus/shared';
import type { ReportRepository } from '../../domain/safety/ReportRepository';
import { ApiError } from '../api/client';

const MIN = 60_000;
const DAY = 24 * 60 * MIN;

const person = (id: string, name: string, username: string): ReportPerson => ({
  id,
  username,
  display_name: name,
  avatar: null,
});
const AN = person('1', 'An', 'an.nguyen');
const BINH = person('2', 'Bình', 'binh.tran');
const TUAN = person('13', 'Tuấn', 'tuan.hoang');
const KHANH = person('7', 'Khánh', 'khanh.le');
const NAM = person('11', 'Nam', 'nam.ho');

// A message id the fake treats as deleted while the sheet was open (10 S-MOD-02 edge 40401).
export const FAKE_GONE_MESSAGE_ID = '404';

// The fake's day is Asia/Ho_Chi_Minh; the backend's is user_settings.timezone (CR-07 mục 11).
const TZ_OFFSET_MS = 7 * 60 * MIN;

const fail = (status: number, code: number, extra = {}) =>
  new ApiError(status, { code, message: `fake ${code}`, ...extra });

const handledAt = (d: ReportTargetDetail) =>
  d.result ? Date.parse(d.result.handled_at) : 0;

const targetKey = (b: CreateReportRequest) =>
  b.target_type === 'message'
    ? `message:${b.message_id}`
    : b.target_type === 'user'
      ? `user:${b.user_id}:${b.server_id ?? ''}`
      : `server:${b.server_id}`;

// Spec 08 Dữ liệu mẫu P2: Nam's profile and Khánh's message pending, the 16/10 batch handled.
function samples(now: number): ReportTargetDetail[] {
  const iso = (ms: number) => new Date(ms).toISOString();
  const ago = (min: number) => iso(now - min * MIN);
  const msg = (
    id: string,
    who: ReportPerson,
    min: number,
    content: string,
    reported = false,
  ): EvidenceMessage => ({
    id,
    author: who,
    type: 'default',
    content,
    attachments: [],
    created_at: ago(min),
    edited_at: null,
    reported,
  });
  const chi = person('3', 'Chi', 'chi.le');
  const mai = person('9', 'Mai', 'mai.tran');
  const lan = person('8', 'Lan', 'lan.vu');
  const ha = person('6', 'Hà', 'ha.nguyen');
  const dung = person('4', 'Dũng', 'dung.pham');
  const phuc = person('14', 'Phúc', 'phuc.le');
  const phong = person('16', 'Phong', 'phong.vu');
  const scam =
    'Nạp 50k nhận tài khoản Wolfram Alpha Pro trọn đời, chuyển khoản trước nhé';
  const sell = 'Bán đề thi giữa kỳ có đáp án 50k, ai cần inbox mình';
  const bio =
    'Nhận làm hộ bài tập lớn, đồ án môn học, giá sinh viên. Inbox mình nhé!';
  const old = now - 2 * DAY;
  const oldAt = (h: number, m: number) => {
    const d = new Date(old);
    d.setHours(h, m, 0, 0);
    return d.toISOString();
  };
  const open = {
    status: 'open' as const,
    result: null,
    message_exists: true,
    profile_changed: null,
    subject_member: { in_server: true, timeout_until: null },
    outranked: false,
    available_actions: [
      'dismiss',
      'delete_message',
      'timeout',
      'kick',
      'ban',
    ] as ReportTargetDetail['available_actions'],
  };
  const handled = {
    status: 'handled' as const,
    message_exists: false,
    profile_changed: null,
    subject_member: { in_server: true, timeout_until: null },
    outranked: false,
    available_actions: [],
  };
  return [
    {
      ...open,
      id: 'r-nam',
      target_type: 'user',
      subject: NAM,
      channel: null,
      message_id: null,
      excerpt: bio,
      report_count: 1,
      reasons: ['spam'],
      first_reported_at: ago(32),
      message_exists: null,
      profile_changed: false,
      available_actions: ['dismiss', 'timeout', 'kick', 'ban'],
      evidence: {
        kind: 'user',
        taken_at: ago(32),
        user: { ...NAM, bio },
      },
      reports: [
        {
          reason: 'spam',
          description: 'Giới thiệu toàn quảng cáo làm bài hộ',
          created_at: ago(32),
        },
      ],
    },
    {
      ...open,
      id: 'r-khanh',
      target_type: 'message',
      subject: KHANH,
      channel: { id: 'c-hoi-dap', name: 'hoi-dap' },
      message_id: 'm-khanh',
      excerpt: sell,
      report_count: 2,
      reasons: ['cheating', 'scam'],
      first_reported_at: ago(5),
      evidence: {
        kind: 'message',
        taken_at: ago(5),
        channel: { id: 'c-hoi-dap', name: 'hoi-dap' },
        messages: [
          msg('e1', lan, 14, 'Mọi người ôn tới chương mấy rồi?'),
          msg('e2', mai, 12, 'Mình mới ôn xong chương 4'),
          msg('e3', ha, 11, 'Có ai có đề giữa kỳ năm ngoái không?'),
          msg('e4', dung, 10, 'Mình có bản scan, tối mình gửi lên #tai-lieu'),
          msg('e5', ha, 8, 'Cảm ơn nha'),
          msg('m-khanh', KHANH, 7, sell, true),
          msg('e7', BINH, 6, 'Đề chưa thi thì làm gì có đáp án'),
          msg('e8', chi, 6, 'Đừng mua nha mọi người'),
          msg('e9', mai, 6, 'Đề còn chưa thi thì lấy đâu ra đáp án'),
          msg('e10', lan, 6, 'Thôi ôn tiếp chương 5 đi mọi người'),
        ],
      },
      reports: [
        {
          reason: 'cheating',
          description: 'Bán đề thi có đáp án ngay trong nhóm ôn thi',
          created_at: ago(5),
        },
        { reason: 'scam', description: null, created_at: ago(3) },
      ],
    },
    // 08 S-SET-05 `handled-by-admin` (v1.10): the NezFocus team, never the admin's name.
    {
      ...handled,
      id: 'r-khanh-admin',
      target_type: 'message',
      subject: KHANH,
      channel: { id: 'c-hoi-dap', name: 'hoi-dap' },
      message_id: 'm-khanh-2',
      excerpt: 'Đề cuối kỳ có đáp án luôn, 100k một bộ, inbox mình',
      report_count: 2,
      reasons: ['cheating', 'scam'],
      first_reported_at: ago(40),
      result: {
        handled_by: { kind: 'admin' },
        handled_via: 'admin',
        handled_at: ago(6),
        actions: [
          { type: 'delete_message' },
          {
            type: 'suspend',
            duration: '7d',
            until: iso(now - 6 * MIN + 7 * DAY),
          },
        ],
      },
      evidence: {
        kind: 'message',
        taken_at: ago(40),
        channel: { id: 'c-hoi-dap', name: 'hoi-dap' },
        messages: [
          msg(
            'm-khanh-2',
            KHANH,
            41,
            'Đề cuối kỳ có đáp án luôn, 100k một bộ, inbox mình',
            true,
          ),
        ],
      },
      reports: [
        { reason: 'cheating', description: null, created_at: ago(40) },
        { reason: 'scam', description: null, created_at: ago(38) },
      ],
    },
    {
      ...handled,
      id: 'r-nam-admin',
      target_type: 'user',
      subject: NAM,
      channel: null,
      message_id: null,
      excerpt: null,
      report_count: 1,
      reasons: ['offensive_profile'],
      first_reported_at: ago(90),
      message_exists: null,
      profile_changed: true,
      result: {
        handled_by: { kind: 'admin' },
        handled_via: 'admin',
        handled_at: ago(2),
        actions: [{ type: 'reset_profile' }],
      },
      evidence: {
        kind: 'user',
        taken_at: ago(90),
        user: { ...NAM, bio },
      },
      reports: [
        { reason: 'offensive_profile', description: null, created_at: ago(90) },
      ],
    },
    {
      ...handled,
      id: 'r-mai',
      target_type: 'user',
      subject: mai,
      channel: null,
      message_id: null,
      excerpt: null,
      report_count: 1,
      reasons: ['other'],
      first_reported_at: oldAt(16, 10),
      message_exists: null,
      profile_changed: false,
      result: {
        handled_by: { kind: 'member', user: AN },
        handled_via: 'reports',
        handled_at: oldAt(21, 5),
        actions: [{ type: 'dismiss' }],
      },
      evidence: {
        kind: 'user',
        taken_at: oldAt(16, 10),
        user: { ...mai, bio: null },
      },
      reports: [
        {
          reason: 'other',
          description: 'Ảnh đại diện phản cảm',
          created_at: oldAt(16, 10),
        },
      ],
    },
    {
      ...handled,
      id: 'r-phong',
      target_type: 'message',
      subject: phong,
      channel: { id: 'c-tai-lieu', name: 'tai-lieu' },
      message_id: 'm-phong',
      excerpt: 'Inbox mình mua khóa học giá rẻ',
      report_count: 1,
      reasons: ['spam'],
      first_reported_at: oldAt(15, 55),
      result: {
        handled_by: { kind: 'member', user: BINH },
        handled_via: 'reports',
        handled_at: oldAt(16, 30),
        actions: [
          { type: 'delete_message' },
          {
            type: 'timeout',
            level: '1d',
            timeout_until: new Date(
              Date.parse(oldAt(16, 30)) + DAY,
            ).toISOString(),
          },
        ],
      },
      evidence: {
        kind: 'message',
        taken_at: oldAt(15, 55),
        channel: { id: 'c-tai-lieu', name: 'tai-lieu' },
        messages: [
          {
            ...msg('m-phong', phong, 0, 'Inbox mình mua khóa học giá rẻ', true),
            created_at: oldAt(15, 54),
          },
        ],
      },
      reports: [
        { reason: 'spam', description: null, created_at: oldAt(15, 55) },
      ],
    },
    {
      ...handled,
      id: 'r-phuc',
      target_type: 'message',
      subject: phuc,
      channel: { id: 'c-tai-lieu', name: 'tai-lieu' },
      message_id: 'm-phuc',
      excerpt: scam,
      report_count: 1,
      reasons: ['scam'],
      first_reported_at: oldAt(15, 40),
      result: {
        handled_by: { kind: 'member', user: TUAN },
        handled_via: 'channel',
        handled_at: oldAt(16, 0),
        actions: [{ type: 'delete_message' }],
      },
      evidence: {
        kind: 'message',
        taken_at: oldAt(15, 40),
        channel: { id: 'c-tai-lieu', name: 'tai-lieu' },
        messages: [
          {
            ...msg('p1', ha, 0, 'Có ai có lời giải bài tập chương 3 không?'),
            created_at: oldAt(15, 31),
          },
          {
            ...msg('p2', mai, 0, 'Mình có, tối mình gửi lên đây nhé'),
            created_at: oldAt(15, 33),
          },
          {
            ...msg('p3', lan, 0, 'Cảm ơn Mai nha'),
            created_at: oldAt(15, 35),
          },
          { ...msg('m-phuc', phuc, 0, scam, true), created_at: oldAt(15, 38) },
        ],
      },
      reports: [
        { reason: 'scam', description: null, created_at: oldAt(15, 40) },
      ],
    },
  ];
}

// EXPO_PUBLIC_FAKE=reports (WORKFLOW 4.2): the POST /reports rules (AC2, AC10) and the queue.
export function createFakeReportRepository(
  delayMs = 400,
  now: () => number = () => Date.now(),
): ReportRepository {
  const wait = () => new Promise((r) => setTimeout(r, delayMs));
  const pending = new Set<string>();
  const sentOn = new Map<number, number>(); // local day → reports counted
  const byServer = new Map<string, ReportTargetDetail[]>();
  const of = (serverId: string) => {
    let list = byServer.get(serverId);
    if (!list) byServer.set(serverId, (list = samples(now())));
    return list;
  };
  const find = (serverId: string, targetId: string) => {
    const d = of(serverId).find((x) => x.id === targetId);
    if (!d) throw fail(404, ErrorCode.NotFound);
    return d;
  };
  return {
    async submit(body) {
      await wait();
      if (!CreateReportRequest.safeParse(body).success)
        throw fail(400, ErrorCode.ValidationError);
      if (
        body.target_type === 'message' &&
        body.message_id === FAKE_GONE_MESSAGE_ID
      )
        throw fail(404, ErrorCode.NotFound);
      const key = targetKey(body);
      if (pending.has(key)) return;
      const local = now() + TZ_OFFSET_MS;
      const day = Math.floor(local / DAY);
      const count = sentOn.get(day) ?? 0;
      if (count >= REPORTS_PER_DAY)
        throw fail(429, ErrorCode.RateLimited, {
          retry_after: Math.ceil(((day + 1) * DAY - local) / 1000),
        });
      sentOn.set(day, count + 1);
      pending.add(key);
    },
    list: async (serverId, { status, messageId }) => {
      await wait();
      const all = of(serverId);
      const targets = all
        .filter((d) => d.status === status)
        .filter((d) => !messageId || d.message_id === messageId)
        // As the backend's page(): pending oldest first, handled newest first.
        .sort((a, b) =>
          status === 'open'
            ? Date.parse(a.first_reported_at) - Date.parse(b.first_reported_at)
            : handledAt(b) - handledAt(a),
        )
        .map(
          ({
            evidence: _e,
            reports: _r,
            message_exists: _m,
            profile_changed: _p,
            subject_member: _s,
            outranked: _o,
            available_actions: _a,
            ...summary
          }) => summary,
        );
      return {
        targets,
        open_count: all.filter((d) => d.status === 'open').length,
        next_cursor: null,
      };
    },
    get: async (serverId, targetId) => {
      await wait();
      return structuredClone(find(serverId, targetId));
    },
    act: async (serverId, targetId, body) => {
      await wait();
      const d = find(serverId, targetId);
      if (d.status === 'handled') throw fail(409, ErrorCode.Conflict);
      const actions: ReportOutcome[] = [];
      const wantsDelete =
        body.action === 'delete_message' ||
        (body.action !== 'dismiss' &&
          (body.delete_message === true ||
            (body.action === 'ban' && (body.delete_message_days ?? 0) > 0)));
      if (body.action === 'delete_message' && !d.message_exists)
        throw fail(404, ErrorCode.NotFound);
      if (wantsDelete && d.message_exists) {
        actions.push({ type: 'delete_message' });
        d.message_exists = false;
      }
      if (body.action === 'dismiss') actions.push({ type: 'dismiss' });
      if (body.action === 'timeout') {
        const ms = TIMEOUT_LEVELS.find((l) => l.key === body.level)!.ms;
        actions.push({
          type: 'timeout',
          level: body.level,
          timeout_until: new Date(now() + ms).toISOString(),
        });
      }
      if (body.action === 'kick') actions.push({ type: 'kick' });
      if (body.action === 'ban')
        actions.push({
          type: 'ban',
          delete_message_days: body.delete_message_days ?? 0,
        });
      d.status = 'handled';
      d.available_actions = [];
      d.result = {
        handled_by: { kind: 'member', user: AN },
        handled_via: 'reports',
        handled_at: new Date(now()).toISOString(),
        actions,
      };
      return structuredClone(d);
    },
  };
}

export const fakeReportRepository = createFakeReportRepository();

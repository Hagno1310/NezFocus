import {
  MAX_SERVERS_PER_USER,
  type ReportOutcome,
  type ReportReason,
} from '@nezfocus/shared';
import { and, count, eq, inArray, isNull, lte, sql } from 'drizzle-orm';
import { SnowflakeGenerator } from '../../common/snowflake.js';
import { fixed } from '../../db/fixture-time.js';
import type { SeedContext } from '../../db/seed.js';
import { DEMO_ADMIN, secondAdmin } from '../admin/admin.seed.js';
import {
  adminAccounts,
  platformAuditLogs,
  type PlatformAuditRow,
} from '../admin/admin.schema.js';
import { channelRecipients, dmPairs } from '../channels/dm.schema.js';
import { pairKey } from '../friends/friends.repository.js';
import { messages } from '../messaging/messages.schema.js';
import { buildServer } from '../servers/server-templates.js';
import { ServersRepository } from '../servers/servers.repository.js';
import { SAMPLE_SERVERS } from '../servers/servers.seed.js';
import {
  ChannelTypeCode,
  channels,
  serverMembers,
  servers,
} from '../servers/servers.schema.js';
import { SAMPLE_USERS } from '../users/users.seed.js';
import { users } from '../users/users.schema.js';
import {
  reportTargets,
  reports,
  type StoredEvidence,
} from './reports.schema.js';

// docs/design/screens/w1-bao-cao.md › Thế giới mẫu (A, 19/10/2026 21:40) and W3 › Nhật ký for
// #1…#4: cases #1…#69, 15 open, the rest handled.
const LAST_CASE = 69;

// Sample times are Vietnam time: '10-18 20:07' → 18/10/2026 20:07 (+07).
const vn = (at: string) =>
  new Date(
    `2026-${at.slice(0, 5)}T${at.slice(6)}${at.length === 11 ? ':00' : ''}+07:00`,
  );
const minutesBefore = (at: Date, minutes: number) =>
  new Date(at.getTime() - minutes * 60_000);

type ServerKey = 'gt2' | 'mobile' | 'guitar' | 'k22';
type Line = [at: Date, author: string, content: string];
type Target =
  | {
      type: 'message';
      in: 'dm' | [ServerKey, channel: string]; // dm: between the author and the first reporter
      lines: Line[]; // the snapshot, oldest first; every line is a real message unless snapshotOnly
      reported?: number; // index in lines, default the last
      snapshotOnly?: true; // only the reported line is real, and it exists already
    }
  | { type: 'user'; who: string; bio: string; server?: ServerKey }
  | { type: 'server'; server: ServerKey; memberCount: number };
type Report = [
  at: Date,
  reporter: string,
  reason: ReportReason,
  description?: string,
];
type AdminOutcome = 'dismiss' | 'delete' | 'reset' | 'suspend_1d';
type Handled =
  | {
      at: Date;
      admin: 'hieu' | 'tram';
      outcome: AdminOutcome;
      reason?: ReportReason;
    }
  | {
      at: Date;
      moderator: string;
      via: 'reports' | 'channel';
      actions: ReportOutcome[];
    };
type SampleCase = {
  no: number;
  target: Target;
  reports: Report[]; // oldest first; the first one took the snapshot
  adminOnly?: true; // W1 "Chỉ admin" inside a server: the subject moderates it
  handled?: Handled;
};

const dm = (lines: Line[], reported?: number): Target => ({
  type: 'message',
  in: 'dm',
  lines,
  ...(reported !== undefined && { reported }),
});
const inChannel = (
  server: ServerKey,
  channel: string,
  lines: Line[],
): Target => ({
  type: 'message',
  in: [server, channel],
  lines,
});

// W1: #1…#39 all by Hiếu / Trâm, mostly Bỏ qua, never about Phong, Vũ, Phúc, Nam or Khánh
// (but #23); W3: #37, #32, #21, #9 are Xóa tin.
const FILLER_POOL = [
  'binh.tran',
  'chi.le',
  'dung.pham',
  'giang.vo',
  'ha.nguyen',
  'lan.vu',
  'mai.tran',
  'minh.do',
  'quan.ng',
  'tuan.hoang',
];
const FILLER_DELETED = [9, 21, 32, 37];
const FILLER_MESSAGES: Record<string, string> = {
  spam: 'Ai cần acc học online giá rẻ thì ib mình nhé',
  harassment: 'Hỏi gì mà hỏi lắm thế, tự đi mà học',
  sensitive: 'Xem link này đi, nội dung người lớn đó',
  other: 'Tối nay ai rảnh đi đá bóng không, thiếu 2 người',
  scam: 'Chuyển trước 100k mình gửi trọn bộ tài liệu cả kỳ',
};
const FILLER_BIOS: Record<string, string> = {
  offensive_profile: 'Đừng có nhắn tin cho tao',
  spam: 'Nhận chạy KPI, làm bài hộ giá rẻ · inbox',
  impersonation: 'Tài khoản chính thức của lớp trưởng K22',
  other: 'Hay quên trả lời tin nhắn',
};
// Handled times of #5…#39: rows 41–50 (#14…#5) 03–07/10, rows 16–25 (#39…#30) 12–14/10.
const FILLER_HANDLED = [
  '10-03 09:20',
  '10-03 20:45',
  '10-04 10:05',
  '10-04 21:10',
  '10-05 09:40', // #5…#9
  '10-05 19:25',
  '10-06 08:50',
  '10-06 20:30',
  '10-07 10:15',
  '10-07 19:50', // #10…#14
  '10-08 09:05',
  '10-08 14:40',
  '10-08 21:15',
  '10-09 08:35',
  '10-09 13:10', // #15…#19
  '10-09 17:45',
  '10-09 21:30',
  '10-10 09:15',
  '10-10 14:20',
  '10-10 20:05', // #20…#24
  '10-11 08:45',
  '10-11 12:30',
  '10-11 16:55',
  '10-11 21:40',
  '10-12 08:20', // #25…#29
  '10-12 11:35',
  '10-12 15:10',
  '10-12 19:45',
  '10-12 22:05',
  '10-13 09:30', // #30…#34
  '10-13 14:15',
  '10-13 20:50',
  '10-14 08:40',
  '10-14 13:25',
  '10-14 20:10', // #35…#39
];

type At = (at: string) => Date;

function filler(no: number, t: At): SampleCase {
  const handledAt = t(FILLER_HANDLED[no - 5]!);
  const reportedAt = minutesBefore(handledAt, 50);
  const subject = FILLER_POOL[no % FILLER_POOL.length]!;
  const reporter = FILLER_POOL[(no + 3) % FILLER_POOL.length]!;
  const admin = no % 2 ? 'hieu' : 'tram';
  const deleted = FILLER_DELETED.includes(no);
  if (deleted || no % 3 === 0) {
    const reason = (
      ['spam', 'harassment', 'sensitive', 'other', 'scam'] as const
    )[no % 5]!;
    return {
      no,
      target: dm([
        [
          minutesBefore(reportedAt, 7),
          reporter,
          'Bạn ơi cho mình hỏi bài tập tuần này với',
        ],
        [minutesBefore(reportedAt, 5), subject, FILLER_MESSAGES[reason]!],
      ]),
      reports: [[reportedAt, reporter, reason]],
      handled: {
        at: handledAt,
        admin,
        outcome: deleted ? 'delete' : 'dismiss',
      },
    };
  }
  const reason = (
    ['offensive_profile', 'spam', 'impersonation', 'other'] as const
  )[no % 4]!;
  return {
    no,
    target: { type: 'user', who: subject, bio: FILLER_BIOS[reason]! },
    reports: [[reportedAt, reporter, reason]],
    handled: { at: handledAt, admin, outcome: 'dismiss' },
  };
}

// #305: t dates a sample time; the demo moves them by whole days (fixture-time.ts).
function sampleCases(t: At): SampleCase[] {
  return [
    // W3 › Nhật ký rows 53–57
    {
      no: 1,
      target: dm([
        [t('09-22 18:30'), 'lan.vu', 'Bạn có slide buổi 2 không?'],
        [
          t('09-22 18:33'),
          'quan.ng',
          'Ai cần acc học online giá rẻ thì ib mình nhé',
        ],
      ]),
      reports: [[t('09-22 18:40'), 'lan.vu', 'spam']],
      handled: { at: t('09-22 19:30'), admin: 'hieu', outcome: 'dismiss' },
    },
    {
      no: 2,
      target: { type: 'user', who: 'minh.do', bio: 'Đừng có nhắn tin cho tao' },
      reports: [[t('09-24 09:50'), 'giang.vo', 'offensive_profile']],
      handled: { at: t('09-24 10:45'), admin: 'tram', outcome: 'dismiss' },
    },
    {
      no: 3,
      target: dm([
        [t('09-27 20:20'), 'mai.tran', 'Bài nhóm mình chia phần chưa?'],
        [t('09-27 20:24'), 'giang.vo', 'Hỏi gì mà hỏi lắm thế, tự đi mà học'],
      ]),
      reports: [[t('09-27 20:30'), 'mai.tran', 'harassment']],
      handled: { at: t('09-27 21:20'), admin: 'hieu', outcome: 'dismiss' },
    },
    {
      no: 4,
      target: {
        type: 'user',
        who: 'quan.ng',
        bio: 'Tài khoản chính thức của lớp trưởng K22',
      },
      reports: [[t('09-30 15:20'), 'chi.le', 'impersonation']],
      handled: { at: t('09-30 16:10'), admin: 'tram', outcome: 'dismiss' },
    },
    ...Array.from({ length: 39 - 4 }, (_, i) => filler(i + 5, t)).map((c) =>
      // W1: Khánh "Bị admin xử lý 1 lần" = #23, Hiếu đặt lại hồ sơ 10/10/2026 14:20 (Spam).
      c.no === 23
        ? {
            no: 23,
            target: {
              type: 'user' as const,
              who: 'khanh.le',
              bio: 'Bán đề thi các môn có đáp án · inbox mình',
            },
            reports: [[t('10-10 13:30'), 'mai.tran', 'spam'] as Report],
            handled: {
              at: t('10-10 14:20'),
              admin: 'hieu' as const,
              outcome: 'reset' as const,
              reason: 'spam' as const,
            },
          }
        : c,
    ),
    // W1 › Đã xử lý, the first rows
    {
      no: 40,
      target: inChannel('gt2', 'hoi-dap', [
        [t('10-15 07:48'), 'lan.vu', 'Có ai làm xong bài 3 chưa?'],
        [
          t('10-15 07:50'),
          'vu.dang',
          'Ai muốn vào nhóm kèo bóng đá thì ib mình nhé',
        ],
      ]),
      reports: [[t('10-15 07:55'), 'lan.vu', 'spam']],
      handled: {
        at: t('10-15 08:30'),
        moderator: 'an.nguyen',
        via: 'channel',
        actions: [{ type: 'delete_message' }],
      },
    },
    {
      no: 41,
      target: inChannel('gt2', 'hoi-dap', [
        [t('10-15 07:59'), 'mai.tran', 'Ai có link Quizlet chương 3 không?'],
        [t('10-15 08:01'), 'quan.ng', 'Bán acc Quizlet Plus giá rẻ, ib mình'],
      ]),
      reports: [[t('10-15 08:05'), 'mai.tran', 'spam']],
      handled: {
        at: t('10-15 09:40'),
        moderator: 'binh.tran',
        via: 'reports',
        actions: [{ type: 'delete_message' }],
      },
    },
    {
      no: 42,
      target: {
        type: 'user',
        who: 'vu.dang',
        bio: 'Link nhóm kèo thơm mỗi ngày',
      },
      reports: [[t('10-15 08:40'), 'ha.nguyen', 'spam']],
      handled: { at: t('10-15 11:05'), admin: 'hieu', outcome: 'dismiss' },
    },
    {
      no: 43,
      target: dm([
        [t('10-15 10:02'), 'minh.do', 'Phần của bạn tối nay xong chưa?'],
        [t('10-15 10:05'), 'phong.vu', 'Mày lại hối tao à, lo phần mày đi'],
      ]),
      reports: [[t('10-15 10:12'), 'minh.do', 'harassment']],
      handled: { at: t('10-15 15:20'), admin: 'tram', outcome: 'dismiss' },
    },
    {
      no: 44,
      target: inChannel('gt2', 'hoi-dap', [
        [
          t('10-15 13:22'),
          'dung.pham',
          'Câu 2 đề cương làm sao vậy mọi người?',
        ],
        [t('10-15 13:25'), 'phuc.le', 'Câu này dễ mà cũng hỏi à'],
      ]),
      reports: [[t('10-15 13:30'), 'dung.pham', 'harassment']],
      handled: {
        at: t('10-15 18:02'),
        moderator: 'tuan.hoang',
        via: 'reports',
        actions: [{ type: 'dismiss' }],
      },
    },
    {
      no: 45,
      target: {
        type: 'user',
        who: 'phuc.le',
        bio: 'Bán acc học online giá rẻ, inbox mình',
      },
      reports: [[t('10-15 16:45'), 'chi.le', 'spam']],
      handled: {
        at: t('10-15 20:40'),
        admin: 'hieu',
        outcome: 'reset',
        reason: 'spam',
      },
    },
    {
      no: 46,
      target: inChannel('mobile', 'thong-bao', [
        [t('10-15 21:12'), 'dung.pham', 'Mai họp nhóm lúc 9 giờ nhé'],
        [t('10-15 21:15'), 'vu.dang', 'Nhóm kèo uy tín, nạp 100k nhận 200k'],
      ]),
      reports: [[t('10-15 21:20'), 'dung.pham', 'spam']],
      handled: { at: t('10-16 11:15'), admin: 'tram', outcome: 'delete' },
    },
    {
      no: 47,
      target: inChannel('gt2', 'tai-lieu', [
        [t('10-16 09:02'), 'ha.nguyen', 'Mình up đề cương chương 5 rồi nhé'],
        [t('10-16 09:05'), 'phuc.le', 'Link tải đề có đáp án đây, 20k một đề'],
      ]),
      reports: [[t('10-16 09:10'), 'ha.nguyen', 'cheating']],
      handled: {
        at: t('10-16 16:00'),
        moderator: 'tuan.hoang',
        via: 'channel',
        actions: [{ type: 'delete_message' }],
      },
    },
    {
      no: 48,
      target: inChannel('gt2', 'tai-lieu', [
        [t('10-16 09:37'), 'lan.vu', 'Mình sửa lại file bài tập chương 4 rồi'],
        [t('10-16 09:40'), 'phong.vu', 'Đứa nào up tài liệu sai thế, ngu à'],
      ]),
      reports: [[t('10-16 09:45'), 'lan.vu', 'harassment']],
      handled: {
        at: t('10-16 16:30'),
        moderator: 'binh.tran',
        via: 'reports',
        actions: [
          { type: 'delete_message' },
          {
            type: 'timeout',
            level: '1d',
            timeout_until: t('10-17 16:30').toISOString(),
          },
        ],
      },
    },
    {
      no: 49,
      target: {
        type: 'user',
        who: 'mai.tran',
        bio: 'Mai · CNTT K22',
        server: 'gt2',
      },
      reports: [[t('10-16 14:20'), 'quan.ng', 'offensive_profile']],
      handled: {
        at: t('10-16 21:05'),
        moderator: 'an.nguyen',
        via: 'reports',
        actions: [{ type: 'dismiss' }],
      },
    },
    {
      no: 50,
      target: dm([
        [t('10-16 16:55'), 'lan.vu', 'Mai bạn đi học không?'],
        [t('10-16 16:58'), 'giang.vo', 'Cho mình mượn 200k, mai trả'],
      ]),
      reports: [[t('10-16 17:05'), 'lan.vu', 'scam']],
      handled: { at: t('10-16 21:30'), admin: 'hieu', outcome: 'dismiss' },
    },
    {
      no: 51,
      target: { type: 'server', server: 'guitar', memberCount: 3 },
      reports: [[t('10-16 19:30'), 'binh.tran', 'other']],
      handled: { at: t('10-16 22:40'), admin: 'tram', outcome: 'dismiss' },
    },
    // W1 › Bằng chứng #52
    {
      no: 52,
      target: dm(
        [
          [
            t('10-17 22:00'),
            'an.nguyen',
            'Phần slide của bạn mình ghép vào rồi nhé',
          ],
          [
            t('10-17 22:02'),
            'phong.vu',
            'Sao hôm nay mày báo cô là tao không làm phần của tao?',
          ],
          [t('10-17 22:06'), 'an.nguyen', 'Mình chỉ báo đúng phần đã nộp thôi'],
          [t('10-17 22:10'), 'phong.vu', 'Mày thích làm màu à'],
          [
            t('10-17 22:11'),
            'an.nguyen',
            'Bạn nói chuyện bình thường được không?',
          ],
          [
            t('10-17 22:13'),
            'phong.vu',
            'Mày nghĩ mày giỏi lắm à? Mai lên lớp biết tay',
          ],
          [t('10-17 22:14'), 'an.nguyen', 'Mình không trả lời nữa.'],
        ],
        5,
      ),
      reports: [
        [
          t('10-17 22:15'),
          'an.nguyen',
          'harassment',
          'Phong dọa đánh mình vì chuyện bài nhóm',
        ],
      ],
    },
    // ponytail: #53 and #54 were handled on 17/10 before #52's first report (22:15), so their first
    // reports cannot come after #52 as "mã việc tăng theo báo cáo đầu" wants; the spec's handled
    // times win.
    {
      no: 53,
      target: {
        type: 'user',
        who: 'quan.ng',
        bio: 'Quân · K22 · thích ăn bún chả',
      },
      reports: [[t('10-17 08:30'), 'chi.le', 'offensive_profile']],
      handled: { at: t('10-17 09:12'), admin: 'hieu', outcome: 'dismiss' },
    },
    {
      no: 54,
      target: dm([
        [t('10-17 09:32'), 'minh.do', 'Bạn nộp phần của bạn chưa?'],
        [t('10-17 09:35'), 'phong.vu', 'Nộp muộn nữa thì đừng trách tao'],
      ]),
      reports: [[t('10-17 09:40'), 'minh.do', 'harassment']],
      handled: {
        at: t('10-17 10:20'),
        admin: 'tram',
        outcome: 'suspend_1d',
        reason: 'harassment',
      },
    },
    {
      no: 55,
      target: {
        type: 'user',
        who: 'nam.ho',
        bio: 'Nhận làm hộ bài tập lớn, đồ án môn học, giá sinh viên. Inbox mình nhé!',
        server: 'gt2',
      },
      reports: [
        [
          t('10-18 19:40'),
          'binh.tran',
          'spam',
          'Giới thiệu toàn quảng cáo làm bài hộ',
        ],
      ],
    },
    {
      no: 56,
      target: inChannel('mobile', 'hoi-dap', [
        [
          t('10-18 19:47'),
          'an.nguyen',
          'Tối nay ai review code màn đăng nhập giúp mình?',
        ],
        [
          t('10-18 19:50'),
          'vu.dang',
          'Kèo tối nay chắc thắng, vào nhóm mình nhé',
        ],
      ]),
      reports: [[t('10-18 19:55'), 'an.nguyen', 'spam']],
      handled: { at: t('10-18 20:05'), admin: 'hieu', outcome: 'delete' },
    },
    // W1 › Bằng chứng #57 (the approved preview, not the 6 messages of 02's #hoi-dap)
    {
      no: 57,
      target: {
        type: 'message',
        in: ['gt2', 'hoi-dap'],
        snapshotOnly: true,
        reported: 5,
        lines: [
          [t('10-18 19:58'), 'lan.vu', 'Mọi người ôn tới chương mấy rồi?'],
          [t('10-18 20:00'), 'mai.tran', 'Mình mới ôn xong chương 4'],
          [
            t('10-18 20:01'),
            'ha.nguyen',
            'Có ai có đề giữa kỳ năm ngoái không?',
          ],
          [
            t('10-18 20:02'),
            'dung.pham',
            'Mình có bản scan, tối mình gửi lên #tai-lieu',
          ],
          [t('10-18 20:04'), 'ha.nguyen', 'Cảm ơn nha'],
          [
            t('10-18 20:05'),
            'khanh.le',
            'Bán đề thi giữa kỳ có đáp án 50k, ai cần inbox mình',
          ],
          [
            t('10-18 20:06:10'),
            'binh.tran',
            'Đề chưa thi thì làm gì có đáp án',
          ],
          [t('10-18 20:06:20'), 'chi.le', 'Đừng mua nha mọi người'],
          [
            t('10-18 20:06:30'),
            'mai.tran',
            'Đề còn chưa thi thì lấy đâu ra đáp án',
          ],
          [t('10-18 20:06:40'), 'lan.vu', 'Thôi ôn tiếp chương 5 đi mọi người'],
        ],
      },
      reports: [
        [
          t('10-18 20:07'),
          'ha.nguyen',
          'cheating',
          'Bán đề thi có đáp án ngay trong nhóm ôn thi',
        ],
        [t('10-18 20:09'), 'mai.tran', 'scam'],
      ],
    },
    {
      no: 58,
      target: { type: 'server', server: 'k22', memberCount: 41 },
      reports: [
        [
          t('10-18 22:30'),
          'ha.nguyen',
          'cheating',
          'Server bán đề thi và đáp án có sẵn',
        ],
        [t('10-18 22:41'), 'lan.vu', 'cheating'],
        [
          t('10-19 07:55'),
          'dung.pham',
          'scam',
          'Chuyển tiền rồi không nhận được tài liệu',
        ],
      ],
    },
    {
      no: 59,
      target: {
        type: 'user',
        who: 'phuc.le',
        bio: 'Tài khoản hỗ trợ chính thức của Phòng Đào tạo PTIT',
      },
      reports: [[t('10-19 08:14'), 'minh.do', 'impersonation']],
    },
    {
      no: 60,
      target: dm([
        [t('10-19 09:22'), 'ha.nguyen', 'Bạn có đáp án bài tập tuần 6 không?'],
        [
          t('10-19 09:25'),
          'vu.dang',
          'Chuyển khoản trước 150k, mình gửi file đáp án ngay',
        ],
      ]),
      reports: [[t('10-19 09:30'), 'ha.nguyen', 'scam']],
    },
    {
      no: 61,
      target: inChannel('gt2', 'thong-bao', [
        [
          t('10-19 10:55'),
          'tuan.hoang',
          'Lịch ôn tuần này mình ghim ở #tai-lieu nhé',
        ],
        [
          t('10-19 11:00'),
          'tuan.hoang',
          'Tuần này nghỉ ôn, ai muốn ôn thì tự lo nhé',
        ],
      ]),
      reports: [
        [
          t('10-19 11:05'),
          'lan.vu',
          'other',
          'Thông báo sai, nhóm vẫn ôn tối thứ Tư',
        ],
      ],
      adminOnly: true, // tuan.hoang is Quản trị of the server (CR-28 #44a)
    },
    {
      no: 62,
      target: {
        type: 'user',
        who: 'phong.vu',
        bio: 'Đứa nào báo cáo tao thì liệu hồn',
      },
      reports: [[t('10-19 13:20'), 'giang.vo', 'offensive_profile']],
    },
    {
      no: 63,
      target: inChannel('gt2', 'hoi-dap', [
        [
          t('10-19 13:55'),
          'chi.le',
          'Chiều nay ai lên thư viện ôn chương 5 không?',
        ],
        [
          t('10-19 13:58'),
          'quan.ng',
          'Nhận làm hộ bài tập lớn giá rẻ, ib mình',
        ],
      ]),
      reports: [[t('10-19 14:02'), 'chi.le', 'spam']],
    },
    {
      no: 64,
      target: dm([
        [
          t('10-19 15:37'),
          'dung.pham',
          'Mình chuyển khoản rồi đó, gửi đề cho mình nhé',
        ],
        [
          t('10-19 15:40'),
          'khanh.le',
          'Chuyển khoản thêm 50k nữa mình mới gửi đề được nhé',
        ],
      ]),
      reports: [
        [
          t('10-19 15:45'),
          'dung.pham',
          'scam',
          'Chuyển tiền rồi không nhận được đề',
        ],
      ],
    },
    {
      no: 65,
      target: dm([
        [t('10-19 17:02'), 'chi.le', 'Ừ, có gì nói đi'],
        [
          t('10-19 17:05'),
          'phuc.le',
          'Mua khóa học online giảm 50% chỉ hôm nay, link đây',
        ],
      ]),
      reports: [[t('10-19 17:10'), 'chi.le', 'spam']],
    },
    {
      no: 66,
      target: inChannel('gt2', 'tai-lieu', [
        [t('10-19 18:22'), 'mai.tran', 'Có ai còn đề cuối kỳ năm ngoái không?'],
        [
          t('10-19 18:25'),
          'phuc.le',
          'Ai muốn có đề cuối kỳ thì chuyển 30k qua số này',
        ],
      ]),
      reports: [[t('10-19 18:30'), 'mai.tran', 'scam']],
    },
    // ponytail: W1 gives #67 2 reports, but a DM has one other person and a reporter reports a
    // target once; seeded with Minh's report only.
    {
      no: 67,
      target: dm([
        [t('10-19 18:55'), 'minh.do', 'Mình gửi lại phần của bạn để sửa nhé'],
        [t('10-19 18:58'), 'phong.vu', 'Mai mày đến lớp thì biết'],
      ]),
      reports: [[t('10-19 19:02'), 'minh.do', 'harassment']],
    },
    {
      no: 68,
      target: {
        type: 'user',
        who: 'vu.dang',
        bio: 'Kèo bóng đá uy tín, nạp 100k nhận 200k · inbox',
      },
      reports: [[t('10-19 20:48'), 'quan.ng', 'spam']],
    },
    {
      no: 69,
      target: inChannel('mobile', 'chao-mung', [
        [t('10-19 21:05'), 'dung.pham', 'Chào Giang nhé'],
        [
          t('10-19 21:08'),
          'giang.vo',
          'Follow trang bán phụ kiện điện thoại của mình nhé',
        ],
      ]),
      reports: [[t('10-19 21:12'), 'dung.pham', 'spam']],
    },
  ];
}

// Bios people have now (W1, 02 › Dữ liệu mẫu), set only when empty; dated before any report.
const CURRENT_BIOS: [username: string, bio: string, updatedAt: string][] = [
  [
    'nam.ho',
    'Nhận làm hộ bài tập lớn, đồ án môn học, giá sinh viên. Inbox mình nhé!',
    '10-17 09:00',
  ],
  [
    'phuc.le',
    'Tài khoản hỗ trợ chính thức của Phòng Đào tạo PTIT',
    '10-18 09:00',
  ],
  ['phong.vu', 'Đứa nào báo cáo tao thì liệu hồn', '10-18 09:00'],
  ['vu.dang', 'Kèo bóng đá uy tín, nạp 100k nhận 200k · inbox', '10-18 09:00'],
  ['khanh.le', 'Bán tài liệu ôn thi giá rẻ · inbox mình', '10-11 09:00'],
];

// Chợ tài liệu K22 (#58): Khánh's; the snapshot says 41 members, the seed has these.
const K22 = {
  name: 'Chợ tài liệu K22',
  createdAt: '10-08 09:00',
  members: [
    'ha.nguyen',
    'lan.vu',
    'dung.pham',
    'quan.ng',
    'giang.vo',
    'phuc.le',
    'vu.dang',
    'minh.do',
  ],
};

// The case numbers are the sample's, so it only runs on a database whose #1…#69 are free.
export async function seedReports(ctx: SeedContext) {
  const { db, ids } = ctx;
  const t: At = (at) => fixed(ctx.shiftDays, vn(at));
  const cases = sampleCases(t);
  const [taken] = await db
    .select({ n: count() })
    .from(reportTargets)
    .where(lte(reportTargets.caseNo, LAST_CASE));
  if (taken!.n)
    return console.log(
      `reports: #1…#${LAST_CASE} already taken (seeded before, or e2e rows), skipped`,
    );

  const people = await db
    .select({ id: users.id, username: users.username, bio: users.bio })
    .from(users)
    .where(
      inArray(
        users.username,
        SAMPLE_USERS.map((u) => u.username),
      ),
    );
  const idOf = new Map(people.map((p) => [p.username!, p.id]));
  if (idOf.size < SAMPLE_USERS.length)
    return console.warn('reports: some sample users are missing, skipped');
  const user = (username: string) => idOf.get(username)!;
  const nameOf = new Map(SAMPLE_USERS.map((u) => [u.username, u.displayName]));

  const tramEmail = secondAdmin(ctx).email;
  const admins = await db
    .select({ id: adminAccounts.id, email: adminAccounts.email })
    .from(adminAccounts)
    .where(inArray(adminAccounts.email, [DEMO_ADMIN.email, tramEmail]));
  const adminId = {
    hieu: admins.find((a) => a.email === DEMO_ADMIN.email)?.id,
    tram: admins.find((a) => a.email === tramEmail)?.id,
  };
  if (!adminId.hieu || !adminId.tram)
    return console.warn('reports: no Hiếu / Trâm admin, skipped');

  const an = user('an.nguyen');
  const owned = await db
    .select({ id: servers.id, name: servers.name })
    .from(servers)
    .where(
      and(
        eq(servers.ownerId, an),
        inArray(
          servers.name,
          SAMPLE_SERVERS.map((s) => s.name),
        ),
        isNull(servers.deletedAt),
      ),
    );
  const ownedId = (name: string) => owned.find((s) => s.name === name)?.id;
  const k22 = await k22Server(ctx, user('khanh.le'), user);
  const serverOf: Record<ServerKey, bigint | undefined> = {
    gt2: ownedId('Ôn thi Giải tích 2'),
    mobile: ownedId('Nhóm đồ án Mobile'),
    guitar: ownedId('CLB Guitar PTIT'),
    k22,
  };
  if (Object.values(serverOf).some((id) => !id))
    return console.warn('reports: a sample server is missing, skipped');
  const serverNames: Record<ServerKey, string> = {
    gt2: 'Ôn thi Giải tích 2',
    mobile: 'Nhóm đồ án Mobile',
    guitar: 'CLB Guitar PTIT',
    k22: K22.name,
  };

  const textChannels = await db
    .select({
      id: channels.id,
      serverId: channels.serverId,
      name: channels.name,
    })
    .from(channels)
    .where(
      and(
        inArray(channels.serverId, [serverOf.gt2!, serverOf.mobile!]),
        eq(channels.type, ChannelTypeCode.text),
        isNull(channels.deletedAt),
      ),
    );
  const channelOf = (server: ServerKey, name: string) =>
    textChannels.find((c) => c.serverId === serverOf[server] && c.name === name)
      ?.id;

  // #57 points at 02's real message (messaging.seed), so message_exists holds.
  const [khanhMessage] = await db
    .select({ id: messages.id })
    .from(messages)
    .where(
      and(
        eq(messages.channelId, channelOf('gt2', 'hoi-dap') ?? 0n),
        eq(messages.authorId, user('khanh.le')),
        eq(
          messages.content,
          'Bán đề thi giữa kỳ có đáp án 50k, ai cần inbox mình',
        ),
      ),
    );
  if (!khanhMessage)
    return console.warn("reports: no Khánh's 20:05 message, skipped");

  // Worker 1: never the ids of the other seeds' messages (worker 0, whole minutes).
  const usedMs = new Set<number>();
  const messageId = (at: Date) => {
    let ms = at.getTime();
    while (usedMs.has(ms)) ms += 1000;
    usedMs.add(ms);
    return { id: new SnowflakeGenerator(1, () => ms).next(), at: new Date(ms) };
  };
  const person = (username: string) => ({
    id: String(user(username)),
    username,
    display_name: nameOf.get(username)!,
    avatar: null,
  });

  await db.transaction(async (tx) => {
    // W1 #69: Giang posts in Nhóm đồ án Mobile, so joins it first.
    await tx
      .insert(serverMembers)
      .values({
        serverId: serverOf.mobile!,
        userId: user('giang.vo'),
        joinedAt: t('10-19 20:55'),
      })
      .onConflictDoNothing();

    const dmOf = async (a: string, b: string, since: Date) => {
      const { low, high } = pairKey(user(a), user(b));
      const [pair] = await tx
        .select({ channelId: dmPairs.channelId })
        .from(dmPairs)
        .where(and(eq(dmPairs.userIdLow, low), eq(dmPairs.userIdHigh, high)));
      if (pair) return pair.channelId;
      const channelId = ids.next();
      await tx
        .insert(channels)
        .values({ id: channelId, type: ChannelTypeCode.dm, createdAt: since });
      // An closed the DM after reporting Phong (#52): spec 09's DM list stays Chi, Bình, Tuấn, Minh.
      await tx.insert(channelRecipients).values(
        [a, b].map((u) => ({
          channelId,
          userId: user(u),
          joinedAt: since,
          closed: u === 'an.nguyen',
        })),
      );
      await tx
        .insert(dmPairs)
        .values({ userIdLow: low, userIdHigh: high, channelId });
      return channelId;
    };

    const touched = new Set<bigint>();
    const audits: PlatformAuditRow[] = [];
    for (const c of cases) {
      const first = c.reports[0]![0];
      const target = c.target;
      let serverId: bigint | null = null;
      let targetId: bigint;
      let channelId: bigint | null = null;
      let subjectId: bigint | null = null;
      let evidence: StoredEvidence;

      if (target.type === 'message') {
        const reportedAt = target.reported ?? target.lines.length - 1;
        const author = target.lines[reportedAt]![1];
        subjectId = user(author);
        if (target.in === 'dm') {
          channelId = await dmOf(author, c.reports[0]![1], target.lines[0]![0]);
        } else {
          serverId = serverOf[target.in[0]]!;
          channelId = channelOf(...target.in)!;
        }
        const deletedAt = deletes(c.handled) ? c.handled!.at : null;
        const lines = target.lines.map(([at, who, content], i) => {
          if (target.snapshotOnly)
            return {
              id:
                i === reportedAt
                  ? khanhMessage.id
                  : new SnowflakeGenerator(2, () => at.getTime()).next(),
              at,
              who,
              content,
            };
          const made = messageId(at);
          return { ...made, who, content };
        });
        if (!target.snapshotOnly) {
          await tx.insert(messages).values(
            lines.map((l, i) => ({
              id: l.id,
              channelId: channelId!,
              authorId: user(l.who),
              content: l.content,
              createdAt: l.at,
              deletedAt: i === reportedAt ? deletedAt : null,
            })),
          );
          touched.add(channelId);
        }
        targetId = lines[reportedAt]!.id;
        evidence = {
          kind: 'message',
          taken_at: first.toISOString(),
          channel: {
            id: String(channelId),
            name: target.in === 'dm' ? null : target.in[1],
          },
          message_id: String(targetId),
          messages: lines.map((l) => ({
            id: String(l.id),
            author: person(l.who),
            type: 'default',
            content: l.content,
            attachments: [],
            created_at: l.at.toISOString(),
            edited_at: null,
          })),
        };
      } else if (target.type === 'user') {
        subjectId = targetId = user(target.who);
        serverId = target.server ? serverOf[target.server]! : null;
        evidence = {
          kind: 'user',
          taken_at: first.toISOString(),
          user: { ...person(target.who), bio: target.bio },
        };
      } else {
        targetId = serverOf[target.server]!;
        evidence = {
          kind: 'server',
          taken_at: first.toISOString(),
          server: {
            id: String(targetId),
            name: serverNames[target.server],
            icon_url: null,
            member_count: target.memberCount,
          },
        };
      }

      const h = c.handled;
      const id = ids.next();
      await tx
        .insert(reportTargets)
        .overridingSystemValue()
        .values({
          id,
          caseNo: c.no,
          serverId,
          targetType: target.type,
          targetId,
          channelId,
          subjectId,
          adminOnly: c.adminOnly ?? false,
          status: !h ? 'open' : isDismissal(h) ? 'dismissed' : 'actioned',
          firstReportedAt: first,
          ...(h &&
            ('admin' in h
              ? {
                  handledBy: adminId[h.admin]!,
                  handledAt: h.at,
                  handledVia: 'admin' as const,
                  actions: adminActions(h),
                }
              : {
                  handledBy: user(h.moderator),
                  handledAt: h.at,
                  handledVia: h.via,
                  actions: h.actions,
                })),
        });
      await tx.insert(reports).values(
        c.reports.map(([at, reporter, reason, description]) => ({
          id: ids.next(),
          reportTargetId: id,
          reporterId: user(reporter),
          targetType: target.type,
          targetId,
          serverId,
          reason,
          description: description ?? null,
          evidence,
          createdAt: at,
        })),
      );
      if (h && 'admin' in h)
        audits.push(
          auditRow(ids.next(), adminId[h.admin]!, h, {
            reportTargetId: id,
            targetType: target.type,
            targetId,
            subjectId,
            closedReports: c.reports.length,
            serverName:
              target.type === 'server' ? serverNames[target.server] : undefined,
          }),
        );
    }
    await tx.insert(platformAuditLogs).values(audits);

    // The next report is #70.
    await tx.execute(
      sql`select setval(pg_get_serial_sequence('report_targets', 'case_no'), (select greatest(${LAST_CASE}, max(case_no)) from report_targets))`,
    );
    await tx
      .update(channels)
      .set({
        lastMessageId: sql`(select max(${messages.id}) from ${messages} where ${messages.channelId} = ${channels.id} and ${messages.deletedAt} is null)`,
      })
      .where(inArray(channels.id, [...touched]));

    for (const [username, bio, updatedAt] of CURRENT_BIOS)
      await tx
        .update(users)
        .set({ bio, profileUpdatedAt: t(updatedAt) })
        .where(and(eq(users.id, user(username)), isNull(users.bio)));
  });
  console.log(
    `reports: ${cases.length} cases (${cases.filter((c) => !c.handled).length} open)`,
  );
}

async function k22Server(
  { db, ids, shiftDays }: SeedContext,
  khanh: bigint,
  user: (username: string) => bigint,
) {
  const [existing] = await db
    .select({ id: servers.id })
    .from(servers)
    .where(and(eq(servers.ownerId, khanh), eq(servers.name, K22.name)));
  if (existing) return existing.id;
  const start = fixed(shiftDays, vn(K22.createdAt));
  const rows = buildServer('general', {
    name: K22.name,
    ownerId: khanh,
    now: start,
    nextId: () => ids.next(),
  });
  if (!(await new ServersRepository(db).create(rows, MAX_SERVERS_PER_USER)))
    return undefined;
  await db.insert(serverMembers).values(
    K22.members.map((username, i) => ({
      serverId: rows.server.id!,
      userId: user(username),
      joinedAt: new Date(start.getTime() + (i + 1) * 60_000),
    })),
  );
  return rows.server.id!;
}

const isDismissal = (h: Handled) =>
  'admin' in h
    ? h.outcome === 'dismiss'
    : h.actions.every((a) => a.type === 'dismiss');

const deletes = (h: Handled | undefined) =>
  !!h &&
  ('admin' in h
    ? h.outcome === 'delete'
    : h.actions.some((a) => a.type === 'delete_message'));

function adminActions(h: Extract<Handled, { admin: string }>): ReportOutcome[] {
  switch (h.outcome) {
    case 'dismiss':
      return [{ type: 'dismiss' }];
    case 'delete':
      return [{ type: 'delete_message' }];
    case 'reset':
      return [{ type: 'reset_profile' }];
    case 'suspend_1d':
      return [
        {
          type: 'suspend',
          duration: '1d',
          until: new Date(h.at.getTime() + 86_400_000).toISOString(),
        },
      ];
  }
}

// REQ-ADMIN-06: one line per decision; details.user_id names who was acted on ("Bị admin xử lý
// {n} lần" counts MESSAGE_DELETE / USER_SUSPEND / PROFILE_RESET / SERVER_REMOVE on it).
function auditRow(
  id: bigint,
  adminId: bigint,
  h: Extract<Handled, { admin: string }>,
  c: {
    reportTargetId: bigint;
    targetType: 'message' | 'user' | 'server';
    targetId: bigint;
    subjectId: bigint | null;
    closedReports: number;
    serverName?: string;
  },
): PlatformAuditRow {
  const common = {
    ...(c.subjectId && { user_id: String(c.subjectId) }),
    reason: h.reason ?? null,
    message: null,
    closed_reports: c.closedReports,
    ...(c.serverName && { server_name: c.serverName }),
  };
  const row = {
    id,
    adminId,
    reportTargetId: c.reportTargetId,
    note: null,
    createdAt: h.at,
  };
  switch (h.outcome) {
    case 'dismiss':
      return {
        ...row,
        actionType: 'REPORT_DISMISS',
        targetType: c.targetType,
        targetId: c.targetId,
        details: common,
      };
    case 'delete':
      return {
        ...row,
        actionType: 'MESSAGE_DELETE',
        targetType: 'message',
        targetId: c.targetId,
        details: { ...common, message_deleted: true },
      };
    case 'reset':
      return {
        ...row,
        actionType: 'PROFILE_RESET',
        targetType: 'user',
        targetId: c.subjectId!,
        details: common,
      };
    case 'suspend_1d':
      return {
        ...row,
        actionType: 'USER_SUSPEND',
        targetType: 'user',
        targetId: c.subjectId!,
        details: {
          ...common,
          duration: '1d',
          until: new Date(h.at.getTime() + 86_400_000).toISOString(),
          message_deleted: false,
        },
      };
  }
}

import { mentionToken } from '@nezfocus/shared';
import { and, arrayContains, eq, inArray, sql } from 'drizzle-orm';
import { SnowflakeGenerator } from '../../common/snowflake.js';
import { fixed } from '../../db/fixture-time.js';
import type { SeedContext } from '../../db/seed.js';
import { SAMPLE_SERVERS } from '../servers/servers.seed.js';
import { channels, servers } from '../servers/servers.schema.js';
import { users } from '../users/users.schema.js';
import { messages, readStates } from './messages.schema.js';

// 02 › "Tin mẫu của #hoi-dap" on 18/10/2026 (+07), text only: the image, reply and reactions
// come with P3-A2 and P3-A1. "@An " is a real mention (#305: 06's read mention item).
const SAMPLE_MESSAGES: [time: string, username: string, content: string][] = [
  [
    '20:02',
    'binh.tran',
    'Mọi người ơi, câu 3 đề giữa kỳ năm ngoái giải thế nào vậy?',
  ],
  ['20:04', 'chi.le', 'Đổi sang tọa độ cực rồi tính tích phân kép là ra nhé'],
  ['20:05', 'khanh.le', 'Bán đề thi giữa kỳ có đáp án 50k, ai cần inbox mình'],
  ['20:06', 'dung.pham', 'Cảm ơn Chi, mình ra 8π/3 rồi'],
  ['20:10', 'binh.tran', '@An tối nay 20:30 vào Phòng học im lặng ôn tiếp nhé'],
  ['20:11', 'an.nguyen', 'Ok, mình vào sớm giữ chỗ'],
];

export async function seedMessages({ db, shiftDays }: SeedContext) {
  const people = await db
    .select({ id: users.id, username: users.username })
    .from(users)
    .where(
      inArray(users.username, [...new Set(SAMPLE_MESSAGES.map((m) => m[1]))]),
    );
  const idOf = new Map(people.map((p) => [p.username, p.id]));
  const an = idOf.get('an.nguyen');
  if (!an) return console.warn('messages: no an.nguyen, skipped');
  const [hoiDap] = await db
    .select({ id: channels.id })
    .from(channels)
    .innerJoin(servers, eq(servers.id, channels.serverId))
    .where(
      and(
        eq(servers.ownerId, an),
        eq(servers.name, SAMPLE_SERVERS[0]!.name),
        eq(channels.name, 'hoi-dap'),
      ),
    );
  if (!hoiDap) return console.warn('messages: no #hoi-dap, skipped');
  const [any] = await db
    .select({ id: messages.id })
    .from(messages)
    .where(eq(messages.channelId, hoiDap.id))
    .limit(1);
  if (any) return console.log('messages: #hoi-dap already has messages');

  // The id carries the sample time, so history and grouping match the frames.
  const rows = SAMPLE_MESSAGES.flatMap(([time, username, content]) => {
    const authorId = idOf.get(username);
    if (!authorId) return [];
    const at = fixed(shiftDays, `2026-10-18T${time}:00+07:00`);
    const mentionsAn = content.startsWith('@An ');
    return [
      {
        id: new SnowflakeGenerator(0, () => at.getTime()).next(),
        channelId: hoiDap.id,
        authorId,
        content: mentionsAn
          ? mentionToken.user(an.toString()) + content.slice(3)
          : content,
        mentionUserIds: mentionsAn ? [an] : [],
        createdAt: at,
      },
    ];
  });
  await db.insert(messages).values(rows);
  await db
    .update(channels)
    .set({ lastMessageId: rows.at(-1)!.id })
    .where(eq(channels.id, hoiDap.id));
  console.log(`messages: ${rows.length} in #hoi-dap`);
}

// 06 › Hộp thư mẫu của An: Chi's and Dũng's unread mentions in #viec-nhom of Nhóm đồ án Mobile,
// minutes before the run (#305), so the demo opens on fresh items and a Home badge.
const FRESH_MENTIONS: [minutesAgo: number, username: string, text: string][] = [
  [
    24,
    'dung.pham',
    'mình đẩy code sửa lỗi đăng nhập lên rồi, review giúp mình nhé',
  ],
  [15, 'chi.le', 'thứ 4 họp nhóm lúc 9h ở thư viện nhé'],
];

export async function seedMentions({ db, now }: SeedContext) {
  const people = await db
    .select({ id: users.id, username: users.username })
    .from(users)
    .where(inArray(users.username, ['an.nguyen', 'dung.pham', 'chi.le']));
  const idOf = new Map(people.map((p) => [p.username, p.id]));
  const an = idOf.get('an.nguyen');
  if (!an) return console.warn('mentions: no an.nguyen, skipped');
  const [board] = await db
    .select({ id: channels.id })
    .from(channels)
    .innerJoin(servers, eq(servers.id, channels.serverId))
    .where(
      and(
        eq(servers.ownerId, an),
        eq(servers.name, SAMPLE_SERVERS[1]!.name),
        eq(channels.name, 'viec-nhom'),
      ),
    );
  if (!board) return console.warn('mentions: no #viec-nhom, skipped');
  const [taken] = await db
    .select({ id: messages.id })
    .from(messages)
    .where(
      and(
        eq(messages.channelId, board.id),
        arrayContains(messages.mentionUserIds, [an]),
      ),
    )
    .limit(1);
  if (taken) return console.log('mentions: An is mentioned already');

  const rows = FRESH_MENTIONS.flatMap(([minutesAgo, username, text]) => {
    const authorId = idOf.get(username);
    if (!authorId) return [];
    const at = new Date(now.getTime() - minutesAgo * 60_000);
    return [
      {
        id: new SnowflakeGenerator(0, () => at.getTime()).next(),
        channelId: board.id,
        authorId,
        content: `${mentionToken.user(an.toString())} ${text}`,
        mentionUserIds: [an],
        createdAt: at,
      },
    ];
  });
  if (!rows.length) return;
  await db.insert(messages).values(rows);
  await db
    .update(channels)
    .set({ lastMessageId: rows.at(-1)!.id })
    .where(eq(channels.id, board.id));
  // REQ-NOTIF-01 (CR-12): each unread mention is +1 on An's badge for the channel.
  await db
    .insert(readStates)
    .values({ userId: an, channelId: board.id, mentionCount: rows.length })
    .onConflictDoUpdate({
      target: [readStates.userId, readStates.channelId],
      set: {
        mentionCount: sql`${readStates.mentionCount} + ${rows.length}`,
      },
    });
  console.log(`mentions: ${rows.length} for an.nguyen in #viec-nhom`);
}

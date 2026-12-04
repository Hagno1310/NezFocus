import {
  ErrorCode,
  NOTIFICATION_PAGE,
  type InboxItem,
  type MessageAuthor,
} from '@nezfocus/shared';
import type { InboxRepository } from '../../domain/inbox/InboxRepository';
import { ApiError } from '../api/client';

const MIN = 60_000;
const person = (id: string, name: string, username: string): MessageAuthor => ({
  id,
  username,
  display_name: name,
  avatar: null,
});
export const FAKE_PEOPLE = {
  binh: person('2', 'Bình', 'binh.tran'),
  chi: person('3', 'Chi', 'chi.pham'),
  dung: person('4', 'Dũng', 'dung.le'),
  giang: person('5', 'Giang', 'giang.vo'),
};
const OTGT2 = { id: '100', name: 'Ôn thi Giải tích 2' };
const MOBILE = { id: '200', name: 'Nhóm đồ án Mobile' };
const ch = (id: string, name: string) => ({ id, name, type: 'text' as const });

let seq = 9999;
// Minutes before now, so "HÔM NAY" stays today whenever the fake runs.
const base = (ago: number, read: boolean) => ({
  id: String(seq--),
  task_id: null,
  read,
  created_at: new Date(Date.now() - ago * MIN).toISOString(),
  actor: null,
  server: null,
  channel: null,
  role_name: null,
  preview: null,
  friend: null,
});
const mention = (
  ago: number,
  read: boolean,
  who: MessageAuthor,
  server: typeof OTGT2,
  channel: ReturnType<typeof ch>,
  text: string,
): InboxItem => ({
  ...base(ago, read),
  type: 'mention',
  data: {
    actor_id: who.id,
    server_id: server.id,
    channel_id: channel.id,
    message_id: String(seq),
    via: 'user',
  },
  actor: who,
  server,
  channel,
  preview: { text, images: 0 },
});
const task = (
  title: string,
  channel: ReturnType<typeof ch>,
  server: typeof OTGT2,
) => ({
  task_id: String(seq),
  server_id: server.id,
  channel_id: channel.id,
  title,
});

// Spec 06 › Hộp thư mẫu của An (`default`): 4 unread, newest first.
export function sampleInbox(): InboxItem[] {
  seq = 9999;
  const hoiDap = ch('101', 'hoi-dap');
  const viecNhom = ch('102', 'viec-nhom');
  const taiLieu = ch('103', 'tai-lieu');
  const mobileViec = ch('201', 'viec-nhom');
  const items: InboxItem[] = [
    mention(
      2,
      true,
      FAKE_PEOPLE.binh,
      OTGT2,
      hoiDap,
      '@An tối nay 20:30 vào Phòng học im lặng ôn tiếp nhé',
    ),
    mention(
      11,
      false,
      FAKE_PEOPLE.chi,
      MOBILE,
      mobileViec,
      '@An thứ 4 họp nhóm lúc 9h ở thư viện nhé',
    ),
    mention(
      20,
      false,
      FAKE_PEOPLE.dung,
      MOBILE,
      mobileViec,
      '@An mình đẩy code sửa lỗi đăng nhập lên rồi, review giúp mình nhé',
    ),
    {
      ...base(24, false),
      type: 'friend_request',
      data: { actor_id: FAKE_PEOPLE.giang.id },
      actor: FAKE_PEOPLE.giang,
      friend: {
        state: 'pending',
        message: 'Mình là Giang lớp K22, xin vào nhóm ôn cùng nhé',
      },
    },
    {
      ...base(32, true),
      type: 'reports_pending',
      data: { server_id: OTGT2.id },
      server: OTGT2,
    },
    {
      ...base(72, false),
      type: 'task_reminder',
      data: {
        ...task('Đọc tài liệu chương 5', viecNhom, OTGT2),
        due_at: new Date(Date.now() + 48 * MIN).toISOString(),
        window: '2h',
        unassigned: false,
      },
      server: OTGT2,
      channel: viecNhom,
    },
    {
      ...base(292, true),
      type: 'reply',
      data: {
        actor_id: FAKE_PEOPLE.chi.id,
        server_id: OTGT2.id,
        channel_id: taiLieu.id,
        message_id: String(seq),
      },
      actor: FAKE_PEOPLE.chi,
      server: OTGT2,
      channel: taiLieu,
      preview: { text: 'Slide chương 4 ở đây nhé, có cả bài tập', images: 0 },
    },
    {
      ...base(1272, true),
      type: 'task_assigned',
      data: {
        ...task('Nộp báo cáo giữa kỳ', viecNhom, OTGT2),
        actor_id: FAKE_PEOPLE.binh.id,
        due_at: new Date(Date.now() + 2 * 24 * 60 * MIN).toISOString(),
      },
      actor: FAKE_PEOPLE.binh,
      server: OTGT2,
      channel: viecNhom,
    },
    {
      ...base(1647, true),
      type: 'missed_call',
      data: {
        actor_id: FAKE_PEOPLE.binh.id,
        channel_id: '300',
        call_id: String(seq),
        has_video: false,
      },
      actor: FAKE_PEOPLE.binh,
    },
    {
      ...base(3 * 24 * 60, true),
      type: 'reports_pending',
      data: { server_id: OTGT2.id },
      server: OTGT2,
    },
  ];
  return items;
}

// An id the fake answers 40401 for (AC4).
export const FAKE_GONE_ID = '404';

// The mention the gateway fake sends a while after READY (`new-arrived`).
export function fakeInboxArrival(): InboxItem {
  const hoiDap = ch('101', 'hoi-dap');
  return {
    ...base(0, false),
    id: '10000',
    type: 'mention',
    data: {
      actor_id: FAKE_PEOPLE.binh.id,
      server_id: OTGT2.id,
      channel_id: hoiDap.id,
      message_id: '10001',
      via: 'everyone',
    },
    actor: FAKE_PEOPLE.binh,
    server: OTGT2,
    channel: hoiDap,
    preview: {
      text: '@everyone 21:00 vào phòng học ôn chương 5 nhé',
      images: 0,
    },
  };
}

// EXPO_PUBLIC_FAKE=inbox: An's sample inbox; the gateway fake plays NOTIFICATION_* on top.
export function createFakeInboxRepository(): InboxRepository & {
  items: InboxItem[];
} {
  const repo = {
    items: sampleInbox(),
    async page(before: string | null) {
      const from = before
        ? repo.items.findIndex((i) => i.id === before) + 1
        : 0;
      const items = repo.items.slice(from, from + NOTIFICATION_PAGE);
      const end = from + NOTIFICATION_PAGE >= repo.items.length;
      return {
        items,
        next_cursor: end ? null : items.at(-1)!.id,
        unread_count: repo.items.filter((i) => !i.read).length,
      };
    },
    async markRead(body: Parameters<InboxRepository['markRead']>[0]) {
      if ('ids' in body) {
        // FAKE_GONE_ID plays an item whose source went meanwhile; any other id is taken as read.
        if (body.ids.includes(FAKE_GONE_ID))
          throw new ApiError(404, {
            code: ErrorCode.NotFound,
            message: 'fake 40401',
          });
        repo.items = repo.items.map((i) =>
          body.ids.includes(i.id) ? { ...i, read: true } : i,
        );
      } else {
        const upTo = BigInt(body.before_id);
        repo.items = repo.items.map((i) =>
          BigInt(i.id) <= upTo ? { ...i, read: true } : i,
        );
      }
    },
  };
  return repo;
}

export const fakeInboxRepository = createFakeInboxRepository();

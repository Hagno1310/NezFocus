import type { InboxItem } from '@nezfocus/shared';
import i18next from 'i18next';
import { beforeAll, describe, expect, it } from 'vitest';
import { vi as strings } from '../../shared/i18n/vi';
import { inboxLine } from './inboxLine';

const TZ = 'Asia/Ho_Chi_Minh';
const at = (local: string) => new Date(`${local}+07:00`).toISOString();
const NOW = new Date(at('2026-10-18T20:12:00'));
const t = i18next.createInstance();
beforeAll(() =>
  t.init({
    lng: 'vi',
    resources: { vi: { translation: strings } },
    interpolation: { escapeValue: false },
  }),
);

const person = (name: string, username: string) => ({
  id: '2',
  username,
  display_name: name,
  avatar: null,
});
const item = (over: Partial<InboxItem> & Pick<InboxItem, 'type' | 'data'>) =>
  ({
    id: '1',
    task_id: null,
    read: false,
    created_at: at('2026-10-18T20:00:00'),
    actor: person('Bình', 'binh.tran'),
    server: { id: '22', name: 'Ôn thi Giải tích 2' },
    channel: { id: '33', name: 'hoi-dap', type: 'text' },
    role_name: null,
    preview: null,
    friend: null,
    ...over,
  }) as InboxItem;
const line = (i: InboxItem) => inboxLine(t.t.bind(t), i, NOW, TZ);
const msg = {
  actor_id: '2',
  server_id: '22',
  channel_id: '33',
  message_id: '44',
};
const task = {
  task_id: '5',
  server_id: '22',
  channel_id: '33',
  title: 'Đọc tài liệu chương 5',
};

describe('inbox rows: the words of spec 06 › Nội dung chữ', () => {
  it('mention / reply: who, the message as it reads, "#kênh · Server"', () => {
    expect(
      line(
        item({
          type: 'mention',
          data: { ...msg, via: 'user' },
          preview: {
            text: '@An tối nay 20:30 vào Phòng học im lặng ôn tiếp nhé',
            images: 0,
          },
        }),
      ),
    ).toEqual({
      title: 'Bình nhắc tới bạn',
      body: '@An tối nay 20:30 vào Phòng học im lặng ôn tiếp nhé',
      source: '#hoi-dap · Ôn thi Giải tích 2',
      visual: {
        kind: 'person',
        person: person('Bình', 'binh.tran'),
        icon: 'at-sign',
      },
    });
    expect(
      line(item({ type: 'mention', data: { ...msg, via: 'everyone' } })).title,
    ).toBe('Bình nhắc tới @everyone');
    expect(
      line(
        item({
          type: 'mention',
          data: { ...msg, via: 'role', role_id: '7' },
          role_name: 'Trưởng nhóm',
        }),
      ).title,
    ).toBe('Bình nhắc tới @Trưởng nhóm');
    const room = line(
      item({
        type: 'reply',
        data: msg,
        channel: { id: '33', name: 'Phòng học im lặng', type: 'voice' },
      }),
    );
    expect([room.title, room.source]).toEqual([
      'Bình trả lời bạn',
      '🔊 Phòng học im lặng · Ôn thi Giải tích 2',
    ]);
  });

  it('a deleted account: "Tài khoản đã bị xóa"', () => {
    const gone = { id: '2', username: null, display_name: null, avatar: null };
    expect(line(item({ type: 'reply', data: msg, actor: gone })).title).toBe(
      'Tài khoản đã bị xóa trả lời bạn',
    );
  });

  it('friend request: the note, the username; accepted: "Bạn và … đã là bạn bè"', () => {
    const giang = person('Giang', 'giang.vo');
    const pending = item({
      type: 'friend_request',
      data: { actor_id: '2' },
      actor: giang,
      server: null,
      channel: null,
      friend: {
        state: 'pending',
        message: 'Mình là Giang lớp K22, xin vào nhóm ôn cùng nhé',
      },
    });
    expect(line(pending)).toMatchObject({
      title: 'Giang muốn kết bạn',
      body: 'Mình là Giang lớp K22, xin vào nhóm ôn cùng nhé',
      source: 'giang.vo',
    });
    expect(
      line({ ...pending, friend: { state: 'accepted', message: null } }),
    ).toMatchObject({
      title: 'Bạn và Giang đã là bạn bè',
      body: null,
    });
  });

  it('tasks: "Còn 2 giờ tới hạn: …" · "Hạn 18/10 · 21:00"; assigned keeps its due date', () => {
    const reminder = line(
      item({
        type: 'task_reminder',
        data: {
          ...task,
          due_at: at('2026-10-18T21:00:00'),
          window: '2h',
          unassigned: false,
        },
        actor: null,
        channel: { id: '33', name: 'viec-nhom', type: 'text' },
      }),
    );
    expect(reminder).toMatchObject({
      title: 'Còn 2 giờ tới hạn: Đọc tài liệu chương 5',
      body: 'Hạn 18/10 · 21:00',
      source: '#viec-nhom · Ôn thi Giải tích 2',
      visual: { kind: 'system', icon: 'alarm-clock' },
    });
    expect(
      line(
        item({
          type: 'task_reminder',
          data: {
            ...task,
            due_at: at('2026-10-18T21:00:00'),
            window: '24h',
            unassigned: true,
          },
        }),
      ).body,
    ).toBe('Chưa có ai làm · Hạn 18/10 · 21:00');
    expect(
      line(
        item({
          type: 'task_assigned',
          data: {
            ...task,
            title: 'Nộp báo cáo giữa kỳ',
            actor_id: '2',
            due_at: at('2026-10-20T23:59:00'),
          },
        }),
      ),
    ).toMatchObject({
      title: 'Bình giao cho bạn: Nộp báo cáo giữa kỳ',
      body: 'Hạn 20/10 · 23:59',
    });
  });

  it('missed call, reports pending', () => {
    expect(
      line(
        item({
          type: 'missed_call',
          data: {
            actor_id: '2',
            channel_id: '9',
            call_id: '8',
            has_video: false,
          },
        }),
      ),
    ).toMatchObject({
      title: 'Cuộc gọi nhỡ từ Bình',
      source: 'Cuộc gọi thoại',
      visual: { icon: 'phone-missed' },
    });
    expect(
      line(
        item({
          type: 'reports_pending',
          data: { server_id: '22' },
          actor: null,
          channel: null,
        }),
      ),
    ).toMatchObject({
      title: 'Có báo cáo mới cần xem ở Ôn thi Giải tích 2',
      source: 'Ôn thi Giải tích 2',
      visual: { kind: 'system', icon: 'flag' },
    });
  });
});

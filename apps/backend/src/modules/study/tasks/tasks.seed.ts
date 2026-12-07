import { addDays, localDateIn, normalizeTaskSearch } from '@nezfocus/shared';
import { and, eq, inArray, isNull } from 'drizzle-orm';
import type { SeedContext } from '../../../db/seed.js';
import { channels, servers } from '../../servers/servers.schema.js';
import { users } from '../../users/users.schema.js';
import {
  TaskStatusCode,
  taskAssignees,
  taskHistory,
  tasks,
  type TaskHistoryValue,
} from './tasks.schema.js';

type Sample = {
  title: string;
  creator: string;
  assignees: string[]; // in the order they were added
  givenBy?: string; // added the others; otherwise everyone took it themselves ("Tôi làm")
  status: keyof typeof TaskStatusCode;
  due?: [number, string]; // [days from today, 'HH:mm'] in Vietnam
  done?: [number, string];
};

// docs/design/screens/05-viec-can-lam.md › Dữ liệu mẫu and 02 S-HOME-03 `task-board`, with
// "today" = the day the seed runs instead of 18/10/2026, so deadlines stay ahead.
const SAMPLE_TASKS: Record<string, Sample[]> = {
  'Ôn thi Giải tích 2': [
    {
      title: 'Giải đề giữa kỳ 2024',
      creator: 'binh.tran',
      assignees: ['dung.pham'],
      status: 'doing',
      due: [-2, '23:59'],
    },
    {
      title: 'Đọc tài liệu chương 5',
      creator: 'an.nguyen',
      assignees: ['an.nguyen'],
      status: 'todo',
      due: [0, '21:00'],
    },
    {
      title: 'Ôn chương 4 — tích phân bội',
      creator: 'chi.le',
      assignees: ['chi.le', 'an.nguyen'],
      status: 'todo',
      due: [0, '23:00'],
    },
    {
      title: 'Nộp báo cáo giữa kỳ',
      creator: 'binh.tran',
      assignees: ['binh.tran', 'an.nguyen'],
      givenBy: 'binh.tran', // 06's only task_assigned item
      status: 'todo',
      due: [5, '23:59'],
    },
    {
      title: 'Làm slide thuyết trình',
      creator: 'an.nguyen',
      assignees: [],
      status: 'todo',
    },
    {
      title: 'Tóm tắt chương 3 — đạo hàm riêng',
      creator: 'an.nguyen',
      assignees: ['an.nguyen'],
      status: 'done',
      done: [-1, '22:05'],
    },
    {
      title: 'Đặt phòng thư viện cho buổi ôn',
      creator: 'an.nguyen',
      assignees: ['an.nguyen'],
      status: 'done',
      done: [-2, '09:30'],
    },
    {
      title: 'Lập lịch ôn tập',
      creator: 'binh.tran',
      assignees: ['binh.tran'],
      status: 'done',
      done: [-6, '20:30'],
    },
    {
      title: 'Tạo kênh tài liệu',
      creator: 'an.nguyen',
      assignees: ['tuan.hoang'],
      givenBy: 'an.nguyen',
      status: 'done',
      done: [-8, '09:15'],
    },
  ],
  'Nhóm đồ án Mobile': [
    {
      title: 'Sửa lỗi đăng nhập',
      creator: 'dung.pham',
      assignees: ['dung.pham', 'an.nguyen'],
      status: 'doing',
      due: [-2, '23:59'],
    },
    {
      // Spec 05 also lists Chi, Giang and Hà, who are not members of this seeded server.
      title: 'Chuẩn bị demo cuối kỳ',
      creator: 'dung.pham',
      assignees: ['dung.pham', 'an.nguyen', 'tuan.hoang', 'vu.dang'],
      status: 'todo',
      due: [18, '23:59'],
    },
    {
      title: 'Thiết kế màn hình đăng nhập',
      creator: 'dung.pham',
      assignees: ['an.nguyen'],
      status: 'done',
      due: [-3, '23:59'],
      done: [-3, '21:40'],
    },
  ],
};

const ZONE = 'Asia/Ho_Chi_Minh'; // UTC+7, no daylight saving

// REQ-STUDY-05: #viec-nhom has its Task Board on; servers seeded before P4-A1 get it here.
// A channel that already has tasks is left alone, so reruns add nothing.
export async function seedTasks({ db, ids, now }: SeedContext) {
  const people = await db
    .select({ id: users.id, username: users.username })
    .from(users);
  const idOf = new Map(people.map((p) => [p.username, p.id]));
  const an = idOf.get('an.nguyen');
  if (!an) return console.warn('tasks: no an.nguyen, skipped');

  const boards = await db
    .select({ id: channels.id, serverId: servers.id, server: servers.name })
    .from(channels)
    .innerJoin(servers, eq(servers.id, channels.serverId))
    .where(
      and(
        eq(servers.ownerId, an),
        inArray(servers.name, Object.keys(SAMPLE_TASKS)),
        eq(channels.name, 'viec-nhom'),
        isNull(channels.deletedAt),
      ),
    );
  if (boards.length)
    await db
      .update(channels)
      .set({ taskBoardEnabled: true })
      .where(
        inArray(
          channels.id,
          boards.map((b) => b.id),
        ),
      );

  const today = localDateIn(now.getTime(), ZONE);
  const at = ([days, hm]: [number, string]) =>
    new Date(`${addDays(today, days)}T${hm}:00+07:00`);
  let created = 0;
  for (const board of boards) {
    const [taken] = await db
      .select({ id: tasks.id })
      .from(tasks)
      .where(eq(tasks.channelId, board.id))
      .limit(1);
    if (taken) continue;
    for (const s of SAMPLE_TASKS[board.server] ?? []) {
      const creator = idOf.get(s.creator);
      const assignees = s.assignees.flatMap((u) => idOf.get(u) ?? []);
      const giver = s.givenBy ? idOf.get(s.givenBy) : undefined;
      const adder = (a: bigint) => giver ?? a;
      if (!creator) continue;
      const due = s.due ? at(s.due) : null;
      const done = s.done ? at(s.done) : null;
      // Made a week before it was due or done, never later than a day ago.
      const start = new Date(
        Math.min(
          (done ?? due ?? now).getTime() - 7 * 86_400_000,
          now.getTime() - 86_400_000,
        ),
      );
      const id = ids.next();
      await db.insert(tasks).values({
        id,
        channelId: board.id,
        serverId: board.serverId,
        title: s.title,
        titleSearch: normalizeTaskSearch(s.title),
        status: TaskStatusCode[s.status],
        dueAt: due,
        createdBy: creator,
        createdAt: start,
        updatedAt: done ?? start,
        completedAt: done,
      });
      if (assignees.length)
        await db.insert(taskAssignees).values(
          assignees.map((userId) => ({
            taskId: id,
            userId,
            addedBy: adder(userId),
            addedAt: start,
          })),
        );
      const row = (
        action: (typeof taskHistory.$inferInsert)['action'],
        actorId: bigint,
        createdAt: Date,
        values: {
          oldValue?: TaskHistoryValue;
          newValue?: TaskHistoryValue;
        } = {},
      ) => ({
        id: ids.next(),
        taskId: id,
        actorId,
        action,
        createdAt,
        ...values,
      });
      const history = [
        row('created', creator, start),
        ...assignees.map((a) =>
          row('assignee_added', adder(a), start, {
            newValue: { user_id: a.toString() },
          }),
        ),
      ];
      const worker = assignees[0] ?? creator;
      if (s.status !== 'todo')
        history.push(
          row('status_changed', worker, start, {
            oldValue: 'todo',
            newValue: 'doing',
          }),
        );
      if (done)
        history.push(
          row('status_changed', worker, done, {
            oldValue: 'doing',
            newValue: 'done',
          }),
        );
      await db.insert(taskHistory).values(history);
      created++;
    }
  }
  console.log(`tasks: ${created} created, ${boards.length} boards on`);
}

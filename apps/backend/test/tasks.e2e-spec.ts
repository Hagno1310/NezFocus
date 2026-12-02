import type { INestApplication } from '@nestjs/common';
import {
  ChannelRoutes,
  MemberRoutes,
  MessageRoutes,
  ErrorCode,
  Permission as P,
  ServerRoutes,
  TaskRoutes,
  type ChannelUpdateEvent,
  type MessageResponse,
  type ServerResponse,
  type Task,
  type TaskBoardResponse,
  type TaskDeleted,
  type TaskHistoryEntry,
  type TaskListResponse,
  type TaskUpdateEvent,
} from '@nezfocus/shared';
import { and, eq } from 'drizzle-orm';
import { SnowflakeGenerator } from '../src/common/snowflake.js';
import { DB, type Db } from '../src/db/db.module.js';
import { readStates } from '../src/modules/messaging/messages.schema.js';
import { notifications } from '../src/modules/notifications/notifications.schema.js';
import { serverMembers } from '../src/modules/servers/servers.schema.js';
import { TaskRemindersService } from '../src/modules/study/tasks/task-reminders.service.js';
import { TasksRepository } from '../src/modules/study/tasks/tasks.repository.js';
import { tasks } from '../src/modules/study/tasks/tasks.schema.js';
import { users } from '../src/modules/users/users.schema.js';
import {
  CapturingMailer,
  completion,
  connectGateway,
  createTestApp,
  http,
  signInWithCode,
  uniqueEmail,
  uniqueUsername,
} from './helpers.js';

const path = (route: string, id: string, userId?: string) =>
  route.replace(':id', id).replace(':userId', userId ?? '');
const inDays = (n: number) =>
  new Date(Date.now() + n * 86_400_000).toISOString();

// REQ-STUDY-06 (P4-A1.2 #163). Needs `pnpm dev:infra`.
describe('Task Board (e2e)', () => {
  let app: INestApplication;
  let mailer: CapturingMailer;
  let db: Db;

  beforeAll(async () => {
    ({ app, mailer } = await createTestApp());
    await app.listen(0);
    db = app.get(DB);
  });

  afterAll(async () => {
    await app.close();
  });

  const signedIn = async (name = 'An') => {
    const session = await signInWithCode(app, mailer, uniqueEmail());
    await http(app)
      .post('/auth/complete-account')
      .auth(session.access_token, { type: 'bearer' })
      .send({ ...completion(uniqueUsername()), display_name: name })
      .expect(200);
    const auth = { type: 'bearer' as const };
    const api = http(app);
    const token = session.access_token;
    return {
      userId: BigInt(session.user.id),
      id: session.user.id,
      token,
      get: (p: string) => api.get(p).auth(token, auth),
      post: (p: string) => api.post(p).auth(token, auth),
      put: (p: string) => api.put(p).auth(token, auth),
      patch: (p: string) => api.patch(p).auth(token, auth),
      delete: (p: string) => api.delete(p).auth(token, auth),
    };
  };
  type Me = Awaited<ReturnType<typeof signedIn>>;

  // An's server; its first text channel is #viec-nhom here, with the board on.
  const serverOf = async (an: Me, ...members: Me[]) => {
    const server = (
      await an
        .post(ServerRoutes.create)
        .send({ name: 'Ôn thi Giải tích 2', template: 'general' })
        .expect(201)
    ).body as ServerResponse;
    if (members.length)
      await db.insert(serverMembers).values(
        members.map((m) => ({
          serverId: BigInt(server.id),
          userId: m.userId,
        })),
      );
    const text = server.channels.find((c) => c.type === 'text')!;
    const voice = server.channels.find((c) => c.type === 'voice')!;
    return { id: server.id, channel: text.id, voice: voice.id };
  };
  const boardOn = async (an: Me, channelId: string) =>
    (
      await an
        .patch(path(TaskRoutes.board, channelId))
        .send({ enabled: true })
        .expect(200)
    ).body as TaskBoardResponse;
  const create = (me: Me, channelId: string, body: object) =>
    me.post(path(TaskRoutes.list, channelId)).send(body);
  const created = async (me: Me, channelId: string, body: object) =>
    (await create(me, channelId, body).expect(201)).body as Task;
  const historyOf = async (me: Me, taskId: string) =>
    (await me.get(path(TaskRoutes.history, taskId)).expect(200))
      .body as TaskHistoryEntry[];
  const itemsOf = (userId: bigint) =>
    db.select().from(notifications).where(eq(notifications.userId, userId));
  // A channel in a category follows it until its own overwrites are switched on.
  const denyView = async (an: Me, channelId: string, userId: string) => {
    await an
      .patch(ChannelRoutes.byId.replace(':id', channelId))
      .send({ permissions_synced: false })
      .expect(200);
    await an
      .put(
        ChannelRoutes.permission
          .replace(':id', channelId)
          .replace(':targetId', userId),
      )
      .send({
        target_type: 'member',
        allow: '0',
        deny: P.VIEW_CHANNEL.toString(),
      })
      .expect(200);
  };

  describe('turning the Task Board on and off', () => {
    it('needs MANAGE_CHANNELS, a text channel; CHANNEL_UPDATE says so', async () => {
      const [an, binh] = [await signedIn(), await signedIn('Bình')];
      const s = await serverOf(an, binh);
      await binh
        .patch(path(TaskRoutes.board, s.channel))
        .send({ enabled: true })
        .expect(403)
        .expect(({ body }) => expect(body.code).toBe(ErrorCode.Forbidden));
      await an
        .patch(path(TaskRoutes.board, s.voice))
        .send({ enabled: true })
        .expect(400);
      const gateway = await connectGateway(app, binh.token);
      expect(await boardOn(an, s.channel)).toEqual({
        channel_id: s.channel,
        enabled: true,
        hidden_open_count: 0,
      });
      const event = await gateway.next(
        'CHANNEL_UPDATE',
        (d) => (d as ChannelUpdateEvent).id === s.channel,
      );
      expect(event.d).toMatchObject({
        task_board_enabled: true,
        updated_by: an.id,
      });
      gateway.close();
    });

    it('AC6 (âm): the board is off → creating a task is 40302', async () => {
      const an = await signedIn();
      const s = await serverOf(an);
      await create(an, s.channel, { title: 'Đọc tài liệu chương 5' })
        .expect(403)
        .expect(({ body }) => expect(body.code).toBe(ErrorCode.Forbidden));
    });

    it('off hides the tasks (count of open ones), on shows them again as they were', async () => {
      const an = await signedIn();
      const s = await serverOf(an);
      await boardOn(an, s.channel);
      const t = await created(an, s.channel, { title: 'Ôn chương 4' });
      await created(an, s.channel, { title: 'Làm slide' });
      const done = await created(an, s.channel, { title: 'Tạo kênh' });
      await an
        .patch(path(TaskRoutes.byId, done.id))
        .send({ status: 'done' })
        .expect(200);
      const off = (
        await an
          .patch(path(TaskRoutes.board, s.channel))
          .send({ enabled: false })
          .expect(200)
      ).body as TaskBoardResponse;
      expect(off.hidden_open_count).toBe(2);
      // S-SET-06 opened again later: the line under the switch still knows.
      expect(
        (await an.get(path(TaskRoutes.board, s.channel)).expect(200)).body,
      ).toEqual({
        channel_id: s.channel,
        enabled: false,
        hidden_open_count: 2,
      });
      await an.get(path(TaskRoutes.board, s.voice)).expect(404);
      await an.get(path(TaskRoutes.list, s.channel)).expect(404);
      await an.get(path(TaskRoutes.byId, t.id)).expect(404);
      await boardOn(an, s.channel);
      const list = (await an.get(path(TaskRoutes.list, s.channel)).expect(200))
        .body as TaskListResponse;
      expect(list.open).toHaveLength(2);
      expect(list.done.map((x) => x.id)).toEqual([done.id]);
    });
  });

  describe('creating', () => {
    it('validates the title, the description and the deadline (40001, 40017)', async () => {
      const an = await signedIn();
      const s = await serverOf(an);
      await boardOn(an, s.channel);
      await create(an, s.channel, { title: 'x'.repeat(201) }).expect(400);
      await create(an, s.channel, {
        title: 'a',
        description: 'y'.repeat(2001),
      }).expect(400);
      await create(an, s.channel, { title: 'a', due_at: inDays(-1) })
        .expect(400)
        .expect(({ body }) =>
          expect(body.code).toBe(ErrorCode.InvalidTaskDueDate),
        );
    });

    it('AC3 (âm): an assignee who cannot view the channel → 40016; waiting for deletion → 40303', async () => {
      const [an, binh, chi, khanh] = [
        await signedIn(),
        await signedIn('Bình'),
        await signedIn('Chi'),
        await signedIn('Khánh'),
      ];
      const s = await serverOf(an, binh, khanh);
      await boardOn(an, s.channel);
      await denyView(an, s.channel, binh.id);
      for (const outsider of [binh, chi])
        await create(an, s.channel, { title: 'a', assignee_ids: [outsider.id] })
          .expect(400)
          .expect(({ body }) =>
            expect(body.code).toBe(ErrorCode.InvalidTaskAssignee),
          );
      await db
        .update(users)
        .set({ accountStatus: 'pending_deletion' })
        .where(eq(users.id, khanh.userId));
      await create(an, s.channel, { title: 'a', assignee_ids: [khanh.id] })
        .expect(403)
        .expect(({ body }) =>
          expect(body.code).toBe(ErrorCode.CannotMessageUser),
        );
    });

    it('AC15: Bình adds An → An gets task_assigned with a push; choosing himself → no item', async () => {
      const [an, binh] = [await signedIn(), await signedIn('Bình')];
      const s = await serverOf(an, binh);
      await boardOn(an, s.channel);
      const gateway = await connectGateway(app, an.token);
      const due = inDays(5);
      const t = await created(binh, s.channel, {
        title: 'Nộp báo cáo giữa kỳ',
        due_at: due,
        assignee_ids: [an.id, binh.id],
      });
      expect(t).toMatchObject({
        status: 'todo',
        creator: { id: binh.id, display_name: 'Bình', left_server: false },
        channel_id: s.channel,
        server_id: s.id,
        server_name: 'Ôn thi Giải tích 2',
      });
      expect(t.assignees.map((a) => [a.id, a.can_view])).toEqual([
        [an.id, true],
        [binh.id, true],
      ]);
      await gateway.next('TASK_CREATE', (d) => (d as Task).id === t.id);
      gateway.close();
      const [item] = await itemsOf(an.userId);
      expect(item).toMatchObject({
        type: 'task_assigned',
        taskId: BigInt(t.id),
        data: {
          actor_id: binh.id,
          task_id: t.id,
          title: 'Nộp báo cáo giữa kỳ',
          due_at: new Date(due).toISOString(),
        },
      });
      expect(await itemsOf(binh.userId)).toEqual([]);
      const history = await historyOf(an, t.id);
      expect(history.map((h) => h.action)).toEqual([
        'assignee_added',
        'assignee_added',
        'created',
      ]);
    });

    it('keeps at most 500 open tasks in a channel (40018)', async () => {
      const an = await signedIn();
      const s = await serverOf(an);
      await boardOn(an, s.channel);
      await fill(an, s, 500);
      await create(an, s.channel, { title: 'Một việc nữa' })
        .expect(409)
        .expect(({ body }) =>
          expect(body.code).toBe(ErrorCode.MaxOpenTasksReached),
        );
    });
  });

  // Rows straight into the table: 500 POSTs would only test the loop.
  const fill = async (
    an: Me,
    s: { id: string; channel: string },
    n: number,
  ) => {
    const ids = app.get(SnowflakeGenerator);
    await db.insert(tasks).values(
      Array.from({ length: n }, (_, i) => ({
        id: ids.next(),
        channelId: BigInt(s.channel),
        serverId: BigInt(s.id),
        title: `Việc ${i}`,
        titleSearch: `viec ${i}`,
        createdBy: an.userId,
      })),
    );
  };

  describe('status', () => {
    it('AC4 (âm): neither creator, assignee nor MANAGE_TASKS → 40302', async () => {
      const [an, binh, dung] = [
        await signedIn(),
        await signedIn('Bình'),
        await signedIn('Dũng'),
      ];
      const s = await serverOf(an, binh, dung);
      await boardOn(an, s.channel);
      const t = await created(binh, s.channel, {
        title: 'a',
        assignee_ids: [binh.id],
      });
      await dung
        .patch(path(TaskRoutes.byId, t.id))
        .send({ status: 'done' })
        .expect(403)
        .expect(({ body }) => expect(body.code).toBe(ErrorCode.Forbidden));
      await dung
        .patch(path(TaskRoutes.byId, t.id))
        .send({ title: 'b' })
        .expect(403);
    });

    it('AC7 + AC12: C (assignee) doing → done shows to everyone; Hoàn tác is one more change', async () => {
      const [an, chi] = [await signedIn(), await signedIn('Chi')];
      const s = await serverOf(an, chi);
      await boardOn(an, s.channel);
      const t = await created(an, s.channel, {
        title: 'a',
        assignee_ids: [chi.id],
      });
      await chi
        .patch(path(TaskRoutes.byId, t.id))
        .send({ status: 'doing' })
        .expect(200);
      const gateway = await connectGateway(app, an.token);
      const done = (
        await chi
          .patch(path(TaskRoutes.byId, t.id))
          .send({ status: 'done' })
          .expect(200)
      ).body as Task;
      expect(done.status).toBe('done');
      expect(done.completed_at).not.toBeNull();
      const event = await gateway.next(
        'TASK_UPDATE',
        (d) => (d as TaskUpdateEvent).status === 'done',
      );
      expect(event.d).toMatchObject({ id: t.id, updated_by: chi.id });
      gateway.close();
      const back = (
        await chi
          .patch(path(TaskRoutes.byId, t.id))
          .send({ status: 'doing' })
          .expect(200)
      ).body as Task;
      expect(back.completed_at).toBeNull();
      const statuses = (await historyOf(an, t.id))
        .filter((h) => h.action === 'status_changed')
        .map(
          (h) => h.action === 'status_changed' && [h.actor?.id, h.old, h.new],
        );
      expect(statuses).toEqual([
        [chi.id, 'done', 'doing'],
        [chi.id, 'doing', 'done'],
        [chi.id, 'todo', 'doing'],
      ]);
    });

    it('AC13 (âm): 500 open tasks → reopening one is 40018 and it stays done', async () => {
      const an = await signedIn();
      const s = await serverOf(an);
      await boardOn(an, s.channel);
      const t = await created(an, s.channel, { title: 'a' });
      await an
        .patch(path(TaskRoutes.byId, t.id))
        .send({ status: 'done' })
        .expect(200);
      await fill(an, s, 500);
      await an
        .patch(path(TaskRoutes.byId, t.id))
        .send({ status: 'doing' })
        .expect(409)
        .expect(({ body }) =>
          expect(body.code).toBe(ErrorCode.MaxOpenTasksReached),
        );
      expect(
        ((await an.get(path(TaskRoutes.byId, t.id)).expect(200)).body as Task)
          .status,
      ).toBe('done');
    });

    it('edits title, description and deadline into the history', async () => {
      const an = await signedIn();
      const s = await serverOf(an);
      await boardOn(an, s.channel);
      const t = await created(an, s.channel, { title: 'a', due_at: inDays(2) });
      const due = inDays(3);
      await an
        .patch(path(TaskRoutes.byId, t.id))
        .send({ title: 'b', description: 'Mỗi người 2 chương', due_at: due })
        .expect(200);
      await an
        .patch(path(TaskRoutes.byId, t.id))
        .send({ due_at: inDays(-1) })
        .expect(400)
        .expect(({ body }) =>
          expect(body.code).toBe(ErrorCode.InvalidTaskDueDate),
        );
      const h = await historyOf(an, t.id);
      expect(
        h
          .slice(0, 3)
          .map((x) => x.action)
          .sort(),
      ).toEqual(['description_changed', 'due_changed', 'title_changed']);
      expect(h.find((x) => x.action === 'title_changed')).toMatchObject({
        old: 'a',
        new: 'b',
      });
      expect(h.find((x) => x.action === 'due_changed')).toMatchObject({
        new: new Date(due).toISOString(),
      });
    });
  });

  describe('assignees', () => {
    it('AC9 (âm): assignee B removing assignee C → 40302; B withdrawing works', async () => {
      const [an, binh, chi] = [
        await signedIn(),
        await signedIn('Bình'),
        await signedIn('Chi'),
      ];
      const s = await serverOf(an, binh, chi);
      await boardOn(an, s.channel);
      const t = await created(an, s.channel, {
        title: 'a',
        assignee_ids: [binh.id, chi.id],
      });
      await binh
        .delete(path(TaskRoutes.assignee, t.id, chi.id))
        .expect(403)
        .expect(({ body }) => expect(body.code).toBe(ErrorCode.Forbidden));
      const after = (
        await binh.delete(path(TaskRoutes.assignee, t.id, '@me')).expect(200)
      ).body as Task;
      expect(after.assignees.map((a) => a.id)).toEqual([chi.id]);
    });

    it('AC10: D who views the channel takes it ("Tôi làm"), the history says so', async () => {
      const [an, dung] = [await signedIn(), await signedIn('Dũng')];
      const s = await serverOf(an, dung);
      await boardOn(an, s.channel);
      const t = await created(an, s.channel, { title: 'a' });
      const taken = (
        await dung.put(path(TaskRoutes.assignee, t.id, '@me')).expect(200)
      ).body as Task;
      expect(taken.assignees.map((a) => a.id)).toEqual([dung.id]);
      const [top] = await historyOf(an, t.id);
      expect(top).toMatchObject({
        action: 'assignee_added',
        actor: { id: dung.id },
        user: { id: dung.id },
      });
      expect(await itemsOf(dung.userId)).toEqual([]);
      // Someone else's PUT needs more: Dũng is now an assignee, Bình is not.
    });

    it('AC11: the last assignee withdrawing leaves it "Chưa giao" and tells the creator; the creator withdrawing does not', async () => {
      const [an, binh] = [await signedIn(), await signedIn('Bình')];
      const s = await serverOf(an, binh);
      await boardOn(an, s.channel);
      const t = await created(an, s.channel, {
        title: 'Nộp báo cáo',
        assignee_ids: [binh.id],
      });
      await binh.delete(path(TaskRoutes.assignee, t.id, '@me')).expect(200);
      const [item] = await itemsOf(an.userId);
      expect(item).toMatchObject({
        type: 'task_unassigned',
        data: { actor_id: binh.id, reason: 'withdrew', title: 'Nộp báo cáo' },
      });
      const mine = await created(an, s.channel, {
        title: 'b',
        assignee_ids: [an.id],
      });
      await an.delete(path(TaskRoutes.assignee, mine.id, '@me')).expect(200);
      expect(await itemsOf(an.userId)).toHaveLength(1);
    });

    it('AC5: B the only assignee leaves the server → "Chưa giao", the creator is told, the history names B', async () => {
      const [an, binh] = [await signedIn(), await signedIn('Bình')];
      const s = await serverOf(an, binh);
      await boardOn(an, s.channel);
      const t = await created(an, s.channel, {
        title: 'Nộp báo cáo',
        assignee_ids: [binh.id],
      });
      await binh.delete(ServerRoutes.leave.replace(':id', s.id)).expect(204);
      const now = (await an.get(path(TaskRoutes.byId, t.id)).expect(200))
        .body as Task;
      expect(now.assignees).toEqual([]);
      const items = await itemsOf(an.userId);
      expect(items.map((i) => i.type)).toEqual(['task_unassigned']);
      expect(items[0]!.data).toMatchObject({
        actor_id: binh.id,
        reason: 'left_server',
      });
      const [top] = await historyOf(an, t.id);
      expect(top).toMatchObject({
        action: 'assignee_removed',
        actor: { id: binh.id },
        user: { id: binh.id },
        left_server: true,
      });
    });

    it('AC5: a kicked assignee is dropped the same way', async () => {
      const [an, binh] = [await signedIn(), await signedIn('Bình')];
      const s = await serverOf(an, binh);
      await boardOn(an, s.channel);
      const t = await created(an, s.channel, {
        title: 'Nộp báo cáo',
        assignee_ids: [binh.id],
      });
      await an
        .delete(
          MemberRoutes.member.replace(':id', s.id).replace(':userId', binh.id),
        )
        .send({})
        .expect(204);
      const now = (await an.get(path(TaskRoutes.byId, t.id)).expect(200))
        .body as Task;
      expect(now.assignees).toEqual([]);
      expect((await itemsOf(an.userId)).map((i) => i.type)).toEqual([
        'task_unassigned',
      ]);
    });

    it('an assignee who loses VIEW_CHANNEL stays one, flagged', async () => {
      const [an, binh] = [await signedIn(), await signedIn('Bình')];
      const s = await serverOf(an, binh);
      await boardOn(an, s.channel);
      const t = await created(an, s.channel, {
        title: 'a',
        assignee_ids: [binh.id],
      });
      await denyView(an, s.channel, binh.id);
      const now = (await an.get(path(TaskRoutes.byId, t.id)).expect(200))
        .body as Task;
      expect(now.assignees).toMatchObject([{ id: binh.id, can_view: false }]);
      await binh.get(path(TaskRoutes.byId, t.id)).expect(404);
    });

    it('the creator who left is marked, still the creator', async () => {
      const [an, binh] = [await signedIn(), await signedIn('Bình')];
      const s = await serverOf(an, binh);
      await boardOn(an, s.channel);
      const t = await created(binh, s.channel, { title: 'a' });
      await binh.delete(ServerRoutes.leave.replace(':id', s.id)).expect(204);
      const now = (await an.get(path(TaskRoutes.byId, t.id)).expect(200))
        .body as Task;
      expect(now.creator).toMatchObject({ id: binh.id, left_server: true });
    });
  });

  describe('listing and search', () => {
    it('finds "de cuong" in "Tổng hợp đề cương", done tasks included', async () => {
      const an = await signedIn();
      const s = await serverOf(an);
      await boardOn(an, s.channel);
      const hit = await created(an, s.channel, { title: 'Tổng hợp đề cương' });
      await created(an, s.channel, { title: 'Làm slide' });
      const done = await created(an, s.channel, { title: 'Đề cương chương 3' });
      await an
        .patch(path(TaskRoutes.byId, done.id))
        .send({ status: 'done' })
        .expect(200);
      const r = (
        await an
          .get(path(TaskRoutes.list, s.channel))
          .query({ q: 'de cuong' })
          .expect(200)
      ).body as TaskListResponse;
      expect(r.open.map((t) => t.id)).toEqual([hit.id]);
      expect(r.done.map((t) => t.id)).toEqual([done.id]);
    });

    it('gives the done group 50 at a time, newest done first', async () => {
      const an = await signedIn();
      const s = await serverOf(an);
      await boardOn(an, s.channel);
      const ids = app.get(SnowflakeGenerator);
      const base = Date.now() - 1000 * 60 * 60;
      await db.insert(tasks).values(
        Array.from({ length: 55 }, (_, i) => ({
          id: ids.next(),
          channelId: BigInt(s.channel),
          serverId: BigInt(s.id),
          title: `Xong ${i}`,
          titleSearch: `xong ${i}`,
          status: 2,
          completedAt: new Date(base + i * 1000),
          createdBy: an.userId,
        })),
      );
      const first = (await an.get(path(TaskRoutes.list, s.channel)).expect(200))
        .body as TaskListResponse;
      expect(first.done).toHaveLength(50);
      expect(first.done[0]!.title).toBe('Xong 54');
      expect(first.done_count).toBe(55);
      expect(first.next_cursor).not.toBeNull();
      const second = (
        await an
          .get(path(TaskRoutes.list, s.channel))
          .query({ cursor: first.next_cursor })
          .expect(200)
      ).body as TaskListResponse;
      expect(second.open).toEqual([]);
      expect(second.done.map((t) => t.title)).toEqual([
        'Xong 4',
        'Xong 3',
        'Xong 2',
        'Xong 1',
        'Xong 0',
      ]);
      expect(second.next_cursor).toBeNull();
    });
  });

  describe('deleting', () => {
    it('only the creator or MANAGE_TASKS; the task_* items go, TASK_DELETE goes out', async () => {
      const [an, binh] = [await signedIn(), await signedIn('Bình')];
      const s = await serverOf(an, binh);
      await boardOn(an, s.channel);
      const t = await created(binh, s.channel, {
        title: 'a',
        assignee_ids: [an.id],
      });
      expect(await itemsOf(an.userId)).toHaveLength(1);
      const theirs = await created(an, s.channel, { title: 'b' });
      await binh.delete(path(TaskRoutes.byId, theirs.id)).expect(403);
      const gateway = await connectGateway(app, an.token);
      await binh.delete(path(TaskRoutes.byId, t.id)).expect(204);
      const event = await gateway.next('TASK_DELETE');
      expect(event.d as TaskDeleted).toEqual({
        id: t.id,
        channel_id: s.channel,
        server_id: s.id,
        deleted_by: binh.id,
      });
      await gateway.next('NOTIFICATION_DELETE');
      gateway.close();
      expect(await itemsOf(an.userId)).toEqual([]);
      await an.get(path(TaskRoutes.byId, t.id)).expect(404);
      // The owner holds MANAGE_TASKS.
      const other = await created(binh, s.channel, { title: 'c' });
      await an.delete(path(TaskRoutes.byId, other.id)).expect(204);
      const rows = await db
        .select()
        .from(tasks)
        .where(and(eq(tasks.id, BigInt(other.id))));
      expect(rows[0]!.deletedAt).not.toBeNull();
    });
  });

  // P4-A1.3 (#164). The clock is the `now` handed to remind(): the real sweep runs each minute.
  describe('deadline reminders', () => {
    const HOUR = 3_600_000;
    const remind = (t: Task, hoursBefore: number) =>
      app
        .get(TaskRemindersService)
        .remind(
          BigInt(t.id),
          new Date(Date.parse(t.due_at!) - hoursBefore * HOUR),
        );
    const reminders = async (userId: bigint) =>
      (await itemsOf(userId)).filter((i) => i.type === 'task_reminder');
    const board = async (...members: Me[]) => {
      const an = await signedIn();
      const s = await serverOf(an, ...members);
      await boardOn(an, s.channel);
      return { an, s };
    };
    const lastLine = async (me: Me, channelId: string) =>
      (
        (await me.get(MessageRoutes.list.replace(':id', channelId)).expect(200))
          .body as MessageResponse[]
      )[0];

    it('AC1: B and C assigned, due 18:00, at 16:00 both get the 2-hour reminder', async () => {
      const [binh, chi] = [await signedIn('Bình'), await signedIn('Chi')];
      const { an, s } = await board(binh, chi);
      const t = await created(an, s.channel, {
        title: 'Nộp báo cáo giữa kỳ',
        due_at: inDays(3),
        assignee_ids: [binh.id, chi.id],
      });
      expect(await remind(t, 2)).toBe('2h');
      for (const who of [binh, chi])
        expect((await reminders(who.userId)).map((i) => i.data)).toEqual([
          {
            task_id: t.id,
            server_id: s.id,
            channel_id: s.channel,
            title: 'Nộp báo cáo giữa kỳ',
            due_at: t.due_at,
            window: '2h',
            unassigned: false,
          },
        ]);
      expect(await reminders(an.userId)).toEqual([]);
      expect(await remind(t, 2)).toBeNull(); // once
    });

    it('AC2: nobody assigned → only the creator, "Chưa có ai làm"', async () => {
      const binh = await signedIn('Bình');
      const { an, s } = await board(binh);
      const t = await created(an, s.channel, {
        title: 'Làm slide thuyết trình',
        due_at: inDays(3),
      });
      expect(await remind(t, 24)).toBe('24h');
      expect((await reminders(an.userId)).map((i) => i.data)).toMatchObject([
        { window: '24h', unassigned: true },
      ]);
      expect(await reminders(binh.userId)).toEqual([]);
    });

    it('AC8: B lost VIEW_CHANNEL → only C; both lost → the creator', async () => {
      const [binh, chi] = [await signedIn('Bình'), await signedIn('Chi')];
      const { an, s } = await board(binh, chi);
      const t = await created(an, s.channel, {
        title: 'Ôn chương 4',
        due_at: inDays(3),
        assignee_ids: [binh.id, chi.id],
      });
      await denyView(an, s.channel, binh.id);
      expect(await remind(t, 24)).toBe('24h');
      expect(await reminders(binh.userId)).toEqual([]);
      expect(await reminders(chi.userId)).toHaveLength(1);
      expect(await reminders(an.userId)).toEqual([]);
      await denyView(an, s.channel, chi.id);
      expect(await remind(t, 2)).toBe('2h');
      expect(await reminders(chi.userId)).toHaveLength(1);
      expect((await reminders(an.userId)).map((i) => i.data)).toMatchObject([
        { window: '2h', unassigned: true },
      ]);
    });

    it('AC14: TASK_REMINDER in the channel carries the task and the people; no mention, no mention_count', async () => {
      const binh = await signedIn('Bình');
      const { an, s } = await board(binh);
      const t = await created(an, s.channel, {
        title: 'Đọc tài liệu chương 5',
        due_at: inDays(3),
        assignee_ids: [an.id, binh.id],
      });
      await remind(t, 2);
      expect(await lastLine(an, s.channel)).toMatchObject({
        type: 'task_reminder',
        system_data: {
          task_id: t.id,
          title: 'Đọc tài liệu chương 5',
          window: '2h',
          // Added together: the app puts the viewer first ("bạn, Bình").
          user_ids: expect.arrayContaining([an.id, binh.id]),
        },
      });
      await new Promise((r) => setTimeout(r, 200));
      for (const who of [an, binh]) {
        expect((await itemsOf(who.userId)).map((i) => i.type)).not.toContain(
          'mention',
        );
        const [state] = await db
          .select()
          .from(readStates)
          .where(
            and(
              eq(readStates.userId, who.userId),
              eq(readStates.channelId, BigInt(s.channel)),
            ),
          );
        expect(state?.mentionCount ?? 0).toBe(0);
      }
    });

    it('nobody left who can view → the line names the creator', async () => {
      const binh = await signedIn('Bình');
      const { an, s } = await board(binh);
      const t = await created(an, s.channel, {
        title: 'a',
        due_at: inDays(3),
        assignee_ids: [binh.id],
      });
      await denyView(an, s.channel, binh.id);
      await remind(t, 2);
      expect(await lastLine(an, s.channel)).toMatchObject({
        system_data: { user_ids: [an.id] },
      });
    });

    it('done, board off or deleted → no reminder', async () => {
      const { an, s } = await board();
      const due = { due_at: inDays(3) };
      const done = await created(an, s.channel, { title: 'xong', ...due });
      await an
        .patch(path(TaskRoutes.byId, done.id))
        .send({ status: 'done' })
        .expect(200);
      const gone = await created(an, s.channel, { title: 'xóa', ...due });
      await an.delete(path(TaskRoutes.byId, gone.id)).expect(204);
      const hidden = await created(an, s.channel, { title: 'ẩn', ...due });
      await an
        .patch(path(TaskRoutes.board, s.channel))
        .send({ enabled: false })
        .expect(200);
      const at = new Date(Date.parse(due.due_at) - 2 * HOUR);
      const swept = await app
        .get(TasksRepository)
        .reminderCandidates(at, 100_000);
      for (const t of [done, gone, hidden]) {
        expect(swept).not.toContain(BigInt(t.id));
        expect(await remind(t, 2)).toBeNull();
      }
      expect(await reminders(an.userId)).toEqual([]);
    });

    it('a new deadline is reminded again; one under 2 hours away gets only what is ahead', async () => {
      const { an, s } = await board();
      const t = await created(an, s.channel, {
        title: 'Nộp báo cáo',
        due_at: inDays(3),
      });
      expect(await remind(t, 24)).toBe('24h');
      const moved = (
        await an
          .patch(path(TaskRoutes.byId, t.id))
          .send({ due_at: inDays(5) })
          .expect(200)
      ).body as Task;
      expect(await remind(moved, 24)).toBe('24h');
      const soon = await created(an, s.channel, {
        title: 'Gấp',
        due_at: new Date(Date.now() + HOUR).toISOString(),
      });
      expect(await remind(soon, 0.5)).toBeNull();
      const tonight = await created(an, s.channel, {
        title: 'Tối nay',
        due_at: new Date(Date.now() + 10 * HOUR).toISOString(),
      });
      expect(await remind(tonight, 2)).toBe('2h');
    });
  });

  // REQ-STUDY-08 (P4-A1.6 #167): Việc cần làm, my tasks from every server.
  describe('my tasks (GET /users/@me/tasks)', () => {
    const mine = async (me: Me, query: object = {}) =>
      (await me.get(TaskRoutes.mine).query(query).expect(200))
        .body as TaskListResponse;
    const titles = (r: TaskListResponse) =>
      [...r.open, ...r.done].map((t) => t.title).sort();

    it('AC1 + AC4: assigned to me or mine unassigned, from every server, one list', async () => {
      const [an, binh] = [await signedIn(), await signedIn('Bình')];
      const one = await serverOf(an, binh);
      const two = await serverOf(binh, an);
      const three = await serverOf(an);
      for (const [owner, s] of [
        [an, one],
        [binh, two],
        [an, three],
      ] as const)
        await boardOn(owner, s.channel);
      await created(binh, one.channel, {
        title: 'Nộp báo cáo giữa kỳ',
        assignee_ids: [an.id, binh.id],
      });
      const took = await created(binh, two.channel, {
        title: 'Sửa lỗi đăng nhập',
      });
      await an.put(path(TaskRoutes.assignee, took.id, '@me')).expect(200);
      await created(an, three.channel, { title: 'Làm slide thuyết trình' });
      const done = await created(an, three.channel, {
        title: 'Đọc chương 5',
        assignee_ids: [an.id],
      });
      await an
        .patch(path(TaskRoutes.byId, done.id))
        .send({ status: 'done' })
        .expect(200);
      // Not mine: Bình's alone, and one An created but gave to Bình.
      await created(binh, one.channel, { title: 'Việc của Bình' });
      await created(an, one.channel, {
        title: 'Giao cho Bình',
        assignee_ids: [binh.id],
      });

      const r = await mine(an);
      expect(titles(r)).toEqual([
        'Làm slide thuyết trình',
        'Nộp báo cáo giữa kỳ',
        'Sửa lỗi đăng nhập',
        'Đọc chương 5',
      ]);
      expect(r.done.map((t) => t.title)).toEqual(['Đọc chương 5']);
      expect(r.done_count).toBe(1);
      expect(
        r.open.find((t) => t.title === 'Làm slide thuyết trình'),
      ).toMatchObject({ assignees: [], server_name: 'Ôn thi Giải tích 2' });
      expect(titles(await mine(an, { server_id: two.id }))).toEqual([
        'Sửa lỗi đăng nhập',
      ]);
    });

    it('AC2: a channel I no longer view, or a board turned off, takes its tasks away', async () => {
      const [an, binh] = [await signedIn(), await signedIn('Bình')];
      const s = await serverOf(binh, an);
      await boardOn(binh, s.channel);
      await created(binh, s.channel, {
        title: 'Viết tài liệu API',
        assignee_ids: [an.id],
      });
      expect(titles(await mine(an))).toEqual(['Viết tài liệu API']);
      await denyView(binh, s.channel, an.id);
      expect(await mine(an)).toEqual({
        open: [],
        done: [],
        done_count: 0,
        next_cursor: null,
      });

      const own = await serverOf(an);
      await boardOn(an, own.channel);
      await created(an, own.channel, { title: 'Làm slide' });
      expect(titles(await mine(an))).toEqual(['Làm slide']);
      await an
        .patch(path(TaskRoutes.board, own.channel))
        .send({ enabled: false })
        .expect(200);
      expect(titles(await mine(an))).toEqual([]);
    });

    it('AC5 + AC6: "de cuong" finds "Tổng hợp đề cương"; done ones 50 at a time', async () => {
      const an = await signedIn();
      const s = await serverOf(an);
      await boardOn(an, s.channel);
      await created(an, s.channel, { title: 'Tổng hợp đề cương' });
      await created(an, s.channel, { title: 'Làm slide' });
      expect(titles(await mine(an, { q: 'de cuong' }))).toEqual([
        'Tổng hợp đề cương',
      ]);

      const ids = app.get(SnowflakeGenerator);
      const base = Date.now() - 1000 * 60 * 60;
      await db.insert(tasks).values(
        Array.from({ length: 120 }, (_, i) => ({
          id: ids.next(),
          channelId: BigInt(s.channel),
          serverId: BigInt(s.id),
          title: `Xong ${i}`,
          titleSearch: `xong ${i}`,
          status: 2,
          completedAt: new Date(base + i * 1000),
          createdBy: an.userId,
        })),
      );
      const first = await mine(an);
      expect(first.done).toHaveLength(50);
      expect(first.done[0]!.title).toBe('Xong 119');
      expect(first.done_count).toBe(120);
      const second = await mine(an, { cursor: first.next_cursor });
      expect(second.open).toEqual([]);
      expect(second.done[0]!.title).toBe('Xong 69');
      expect(second.next_cursor).not.toBeNull();
    });
  });
});

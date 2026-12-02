import { Injectable } from '@nestjs/common';
import {
  ErrorCode,
  MAX_OPEN_TASKS_PER_CHANNEL,
  Permission,
  TASK_DONE_PAGE,
  normalizeTaskSearch,
  type CreateTaskRequest,
  type Task,
  type TaskBoardResponse,
  type TaskHistoryEntry,
  type TaskHistoryQuery,
  type MyTasksQuery,
  type TaskListQuery,
  type TaskListResponse,
  type UpdateTaskRequest,
} from '@nezfocus/shared';
import { AppError } from '../../../common/app-error.js';
import { Clock } from '../../../common/clock.js';
import { SnowflakeGenerator } from '../../../common/snowflake.js';
import type { Tx } from '../../../db/db.module.js';
import { EventPublisher } from '../../gateway/event-publisher.js';
import { NotificationService } from '../../notifications/notification-service.js';
import { PermissionService } from '../../permissions/permission.service.js';
import { ChannelsService } from '../../servers/channels.service.js';
import { ChannelTypeCode } from '../../servers/servers.schema.js';
import {
  canAddAssignee,
  canChangeStatus,
  canEditTask,
  canRemoveAssignee,
  type TaskActor,
} from './task-rules.js';
import { passedReminders } from './task-reminders.js';
import { toHistoryEntry, toTask } from './tasks.dto.js';
import {
  TasksRepository,
  type BoardChannel,
  type TaskScope,
  type TaskView,
} from './tasks.repository.js';
import {
  TaskStatusCode,
  type TaskHistoryAction,
  type TaskHistoryValue,
} from './tasks.schema.js';

const notFound = () => new AppError(ErrorCode.NotFound, 'Unknown task');
const forbidden = () => new AppError(ErrorCode.Forbidden, 'missing permission');
const pastDue = () =>
  new AppError(ErrorCode.InvalidTaskDueDate, 'The deadline has passed', {
    due_at: [{ code: 'PAST', message: 'The deadline must be in the future' }],
  });
const tooMany = () =>
  new AppError(
    ErrorCode.MaxOpenTasksReached,
    `A channel has at most ${MAX_OPEN_TASKS_PER_CHANNEL} open tasks`,
  );
const cannotView = () =>
  new AppError(
    ErrorCode.InvalidTaskAssignee,
    'An assignee must be able to view the channel',
  );
const gone = () =>
  new AppError(ErrorCode.CannotMessageUser, 'This account is being deleted');
const badCursor = () =>
  new AppError(ErrorCode.ValidationError, 'Invalid cursor', {
    cursor: [{ code: 'INVALID', message: 'Unknown cursor' }],
  });

type Change = {
  action: TaskHistoryAction;
  oldValue?: TaskHistoryValue;
  newValue?: TaskHistoryValue;
};

// next_cursor: "<completed_at ms>.<id>" of the last done task of the page.
const encodeCursor = (at: Date, id: bigint) => `${at.getTime()}.${id}`;
const decodeCursor = (cursor?: string) => {
  if (cursor === undefined) return undefined;
  const m = /^(\d{1,15})\.(\d{1,20})$/.exec(cursor);
  if (!m) throw badCursor();
  return { at: new Date(Number(m[1])), id: BigInt(m[2]!) };
};

const isPast = (due: string | null | undefined, now: Date) =>
  due != null && Date.parse(due) <= now.getTime();

// REQ-STUDY-06: Task Board, assignees, Lịch sử Task. Rules: task-rules.ts, SRS 8.4.4.
@Injectable()
export class TasksService {
  constructor(
    private readonly repo: TasksRepository,
    private readonly permissions: PermissionService,
    private readonly channels: ChannelsService,
    private readonly events: EventPublisher,
    private readonly inbox: NotificationService,
    private readonly ids: SnowflakeGenerator,
    private readonly clock: Clock,
  ) {}

  async board(userId: bigint, channelId: bigint): Promise<TaskBoardResponse> {
    const channel = await this.repo.channel(channelId);
    if (
      channel?.type !== ChannelTypeCode.text ||
      !(await this.canView(userId, channelId))
    )
      throw notFound();
    const enabled = channel.taskBoardEnabled;
    return {
      channel_id: channelId.toString(),
      enabled,
      hidden_open_count: enabled ? 0 : await this.repo.countOpen(channelId),
    };
  }

  // REQ-STUDY-08 Việc cần làm: assigned to me or mine unassigned, in every server, only where I
  // still view the channel (AC2) and its Task Board is on (CR-17).
  async mine(userId: bigint, query: MyTasksQuery): Promise<TaskListResponse> {
    const serverId =
      query.server_id === undefined ? undefined : BigInt(query.server_id);
    const channelIds: bigint[] = [];
    for (const id of await this.repo.mineChannels(userId, serverId))
      if (await this.canView(userId, id)) channelIds.push(id);
    return this.page({ mine: userId, channelIds }, query);
  }

  async setBoard(
    userId: bigint,
    channelId: bigint,
    enabled: boolean,
  ): Promise<TaskBoardResponse> {
    await this.channels.setTaskBoard(userId, channelId, enabled);
    return {
      channel_id: channelId.toString(),
      enabled,
      hidden_open_count: enabled ? 0 : await this.repo.countOpen(channelId),
    };
  }

  async list(
    userId: bigint,
    channelId: bigint,
    query: TaskListQuery,
  ): Promise<TaskListResponse> {
    const channel = await this.repo.channel(channelId);
    if (!(await this.visible(userId, channel))) throw notFound();
    return this.page({ channelId }, query);
  }

  // Open ones whole, done ones 50 at a time newest first (DEC-40), title search (CR-20 #8).
  private async page(
    scope: TaskScope,
    query: TaskListQuery,
  ): Promise<TaskListResponse> {
    const q = query.q === undefined ? undefined : normalizeTaskSearch(query.q);
    const after = decodeCursor(query.cursor);
    if ('channelIds' in scope && !scope.channelIds.length)
      return { open: [], done: [], done_count: 0, next_cursor: null };
    const open = after ? [] : await this.repo.openIds(scope, q);
    const done = await this.repo.doneIds(scope, q, after, TASK_DONE_PAGE + 1);
    const page = done.slice(0, TASK_DONE_PAGE);
    const doneCount = await this.repo.countDone(scope, q);
    const last = page.at(-1);
    const all = await this.toTasks(
      await this.repo.views([...open, ...page.map((d) => d.id)]),
    );
    return {
      open: all.slice(0, open.length),
      done: all.slice(open.length),
      done_count: doneCount,
      next_cursor:
        done.length > TASK_DONE_PAGE && last?.completedAt
          ? encodeCursor(last.completedAt, last.id)
          : null,
    };
  }

  async get(userId: bigint, taskId: bigint): Promise<Task> {
    const { view } = await this.access(userId, taskId);
    return (await this.toTasks([view]))[0]!;
  }

  async history(
    userId: bigint,
    taskId: bigint,
    query: TaskHistoryQuery,
  ): Promise<TaskHistoryEntry[]> {
    await this.access(userId, taskId);
    const before =
      query.before === undefined ? undefined : BigInt(query.before);
    return (await this.repo.historyOf(taskId, before, query.limit)).map(
      toHistoryEntry,
    );
  }

  async create(
    userId: bigint,
    channelId: bigint,
    body: CreateTaskRequest,
  ): Promise<Task> {
    const channel = await this.repo.channel(channelId);
    if (
      !channel ||
      channel.type !== ChannelTypeCode.text ||
      !(await this.canView(userId, channelId))
    )
      throw new AppError(ErrorCode.NotFound, 'Unknown channel');
    // AC6 (âm): no board, no task.
    if (!channel.taskBoardEnabled) throw forbidden();
    await this.permissions.require(
      userId,
      { channelId },
      Permission.CREATE_TASKS,
    );
    const now = this.clock.now();
    if (isPast(body.due_at, now)) throw pastDue();
    const due = body.due_at === null ? null : new Date(body.due_at);
    const assigneeIds = body.assignee_ids.map(BigInt);
    await this.checkAssignees(channelId, assigneeIds);
    const id = this.ids.next();
    await this.repo.inChannel(channelId, async (tx) => {
      if (
        (await this.repo.countOpen(channelId, tx)) >= MAX_OPEN_TASKS_PER_CHANNEL
      )
        throw tooMany();
      await this.repo.insert(tx, {
        id,
        channelId,
        serverId: channel.serverId,
        title: body.title,
        titleSearch: normalizeTaskSearch(body.title),
        description: body.description,
        dueAt: due,
        ...passedReminders(due, now),
        createdBy: userId,
        createdAt: now,
        updatedAt: now,
      });
      await this.repo.addAssignees(
        tx,
        id,
        assigneeIds.map((a) => ({ userId: a, addedBy: userId, addedAt: now })),
      );
      await this.record(tx, id, userId, now, [
        { action: 'created' },
        ...assigneeIds.map((a): Change => ({
          action: 'assignee_added',
          newValue: { user_id: a.toString() },
        })),
      ]);
    });
    const task = await this.load(id);
    await this.events.toChannel(channelId, 'TASK_CREATE', task);
    await this.tellAssigned(task, userId, assigneeIds);
    return task;
  }

  async update(
    userId: bigint,
    taskId: bigint,
    body: UpdateTaskRequest,
  ): Promise<Task> {
    const { view, actor } = await this.access(userId, taskId);
    const edits =
      body.title !== undefined ||
      body.description !== undefined ||
      body.due_at !== undefined;
    if (edits && !canEditTask(actor)) throw forbidden();
    if (body.status !== undefined && !canChangeStatus(actor)) throw forbidden();
    const now = this.clock.now();
    const t = view.task;
    const changes: Change[] = [];
    const set: Parameters<TasksRepository['update']>[2] = {};
    if (body.title !== undefined && body.title !== t.title) {
      changes.push({
        action: 'title_changed',
        oldValue: t.title,
        newValue: body.title,
      });
      Object.assign(set, {
        title: body.title,
        titleSearch: normalizeTaskSearch(body.title),
      });
    }
    if (body.description !== undefined && body.description !== t.description) {
      changes.push({ action: 'description_changed' });
      set.description = body.description;
    }
    const due =
      body.due_at === undefined
        ? undefined
        : body.due_at === null
          ? null
          : new Date(body.due_at);
    if (due !== undefined && due?.getTime() !== t.dueAt?.getTime()) {
      if (isPast(body.due_at, now)) throw pastDue();
      changes.push({
        action: 'due_changed',
        oldValue: t.dueAt?.toISOString() ?? null,
        newValue: due?.toISOString() ?? null,
      });
      // A new deadline gets the reminders still ahead of it again.
      Object.assign(set, { dueAt: due, ...passedReminders(due, now) });
    }
    const status = body.status && TaskStatusCode[body.status];
    if (status !== undefined && status !== t.status) {
      changes.push({
        action: 'status_changed',
        oldValue: statusOf(t.status),
        newValue: body.status!,
      });
      set.status = status;
      set.completedAt = status === TaskStatusCode.done ? now : null;
    }
    if (!changes.length) return (await this.toTasks([view]))[0]!;
    set.updatedAt = now;
    const reopens =
      t.status === TaskStatusCode.done &&
      status !== undefined &&
      status !== t.status;
    await this.repo.inChannel(t.channelId, async (tx) => {
      // AC13 (âm): reopening (Hoàn tác included) at 500 open tasks.
      if (
        reopens &&
        (await this.repo.countOpen(t.channelId, tx)) >=
          MAX_OPEN_TASKS_PER_CHANNEL
      )
        throw tooMany();
      await this.repo.update(tx, taskId, set);
      await this.record(tx, taskId, userId, now, changes);
    });
    return this.updated(taskId, userId);
  }

  async remove(userId: bigint, taskId: bigint): Promise<void> {
    const { view, actor } = await this.access(userId, taskId);
    if (!canEditTask(actor)) throw forbidden();
    const now = this.clock.now();
    await this.repo.inChannel(view.task.channelId, async (tx) => {
      await this.repo.update(tx, taskId, { deletedAt: now, updatedAt: now });
      await this.record(tx, taskId, userId, now, [{ action: 'deleted' }]);
    });
    // NOTIF-05 AC10: its inbox items go with it.
    await this.inbox.deleteBySource({ task_id: taskId });
    await this.events.toChannel(view.task.channelId, 'TASK_DELETE', {
      id: taskId.toString(),
      channel_id: view.task.channelId.toString(),
      server_id: view.task.serverId.toString(),
      deleted_by: userId.toString(),
    });
  }

  // `target` null = me ("Tôi làm", AC10).
  async addAssignee(
    userId: bigint,
    taskId: bigint,
    target: bigint | null,
  ): Promise<Task> {
    const { view, actor } = await this.access(userId, taskId);
    const who = target ?? userId;
    if (!canAddAssignee(actor, who === userId)) throw forbidden();
    if (view.assignees.some((a) => a.id === who))
      return (await this.toTasks([view]))[0]!;
    await this.checkAssignees(view.task.channelId, [who]);
    const now = this.clock.now();
    const added = await this.repo.inChannel(view.task.channelId, async (tx) => {
      const [row] = await this.repo.addAssignees(tx, taskId, [
        { userId: who, addedBy: userId, addedAt: now },
      ]);
      if (row !== undefined)
        await this.record(tx, taskId, userId, now, [
          { action: 'assignee_added', newValue: { user_id: who.toString() } },
        ]);
      return row !== undefined;
    });
    const task = added
      ? await this.updated(taskId, userId)
      : await this.load(taskId);
    if (added) await this.tellAssigned(task, userId, [who]);
    return task;
  }

  async removeAssignee(
    userId: bigint,
    taskId: bigint,
    target: bigint | null,
  ): Promise<Task> {
    const { view, actor } = await this.access(userId, taskId);
    const who = target ?? userId;
    if (!canRemoveAssignee(actor, who === userId)) throw forbidden();
    const left = await this.unassign(view, who, userId, false);
    if (left === null) return (await this.toTasks([view]))[0]!;
    // AC11: the last one withdrawing leaves it "Chưa giao"; the creator withdrawing is skipped.
    if (left === 0 && who === userId)
      await this.tellUnassigned(view, userId, 'withdrew');
    return this.updated(taskId, userId);
  }

  // AC5 (CR-28 #50): leave, kick, ban or purge. The leaver is the history's actor.
  async leftServer(serverId: bigint, userId: bigint) {
    for (const taskId of await this.repo.assignedIn(serverId, userId))
      await this.dropLeaver(taskId, userId);
  }

  async leftEverywhere(userId: bigint) {
    for (const { id } of await this.repo.assignedAnywhere(userId))
      await this.dropLeaver(id, userId);
  }

  private async dropLeaver(taskId: bigint, userId: bigint) {
    const view = await this.repo.view(taskId);
    if (!view) return;
    const left = await this.unassign(view, userId, userId, true);
    if (left === null) return;
    if (left === 0) await this.tellUnassigned(view, userId, 'left_server');
    if (view.channel.taskBoardEnabled) await this.updated(taskId, userId);
  }

  // null: was not an assignee; else how many are left.
  private async unassign(
    view: TaskView,
    who: bigint,
    actorId: bigint,
    leftServer: boolean,
  ): Promise<number | null> {
    const now = this.clock.now();
    return this.repo.inChannel(view.task.channelId, async (tx) => {
      if (!(await this.repo.removeAssignee(tx, view.task.id, who))) return null;
      await this.record(tx, view.task.id, actorId, now, [
        {
          action: 'assignee_removed',
          oldValue: leftServer
            ? { user_id: who.toString(), left_server: true }
            : { user_id: who.toString() },
        },
      ]);
      return this.repo.assigneeCount(tx, view.task.id);
    });
  }

  // AC15: whoever someone else added; NotificationService skips the actor themself.
  private async tellAssigned(task: Task, actorId: bigint, added: bigint[]) {
    for (const userId of added)
      await this.inbox.create(
        userId,
        'task_assigned',
        {
          actor_id: actorId.toString(),
          task_id: task.id,
          server_id: task.server_id,
          channel_id: task.channel_id,
          title: task.title,
          due_at: task.due_at,
        },
        { task_id: BigInt(task.id) },
      );
  }

  private async tellUnassigned(
    view: TaskView,
    actorId: bigint,
    reason: 'withdrew' | 'left_server',
  ) {
    await this.inbox.create(
      view.task.createdBy,
      'task_unassigned',
      {
        actor_id: actorId.toString(),
        task_id: view.task.id.toString(),
        server_id: view.task.serverId.toString(),
        channel_id: view.task.channelId.toString(),
        title: view.task.title,
        reason,
      },
      { task_id: view.task.id },
    );
  }

  private async updated(taskId: bigint, actorId: bigint) {
    const task = await this.load(taskId);
    await this.events.toChannel(BigInt(task.channel_id), 'TASK_UPDATE', {
      ...task,
      updated_by: actorId.toString(),
    });
    return task;
  }

  private async load(taskId: bigint): Promise<Task> {
    const view = await this.repo.view(taskId);
    if (!view) throw notFound();
    return (await this.toTasks([view]))[0]!;
  }

  private record(
    tx: Tx,
    taskId: bigint,
    actorId: bigint,
    at: Date,
    changes: Change[],
  ) {
    return this.repo.history(
      tx,
      changes.map((c) => ({
        id: this.ids.next(),
        taskId,
        actorId,
        createdAt: at,
        ...c,
      })),
    );
  }

  // 40303 before 40016: a member waiting for deletion may still view the channel.
  private async checkAssignees(channelId: bigint, ids: bigint[]) {
    if (!ids.length) return;
    if ((await this.repo.goneAccounts(ids)).size) throw gone();
    const viewers = await this.permissions.whoCan(
      ids,
      { channelId },
      Permission.VIEW_CHANNEL,
    );
    if (ids.some((id) => !viewers.has(id))) throw cannotView();
  }

  // A live task on a board that is on, in a channel I view; else 40401 (lost-access).
  private async access(userId: bigint, taskId: bigint) {
    const view = await this.repo.view(taskId);
    if (!view || !(await this.visible(userId, view.channel))) throw notFound();
    const actor: TaskActor = {
      isCreator: view.task.createdBy === userId,
      isAssignee: view.assignees.some((a) => a.id === userId),
      manageTasks: await this.permissions.can(
        userId,
        { channelId: view.task.channelId },
        Permission.MANAGE_TASKS,
      ),
    };
    return { view, actor };
  }

  private async visible(userId: bigint, channel: BoardChannel | undefined) {
    return (
      channel !== undefined &&
      channel.type === ChannelTypeCode.text &&
      channel.taskBoardEnabled &&
      (await this.canView(userId, channel.id))
    );
  }

  private canView(userId: bigint, channelId: bigint) {
    return this.permissions.can(userId, { channelId }, Permission.VIEW_CHANNEL);
  }

  private async toTasks(views: TaskView[]): Promise<Task[]> {
    const byChannel = new Map<bigint, Set<bigint>>();
    for (const v of views) {
      const ids = byChannel.get(v.task.channelId) ?? new Set<bigint>();
      for (const a of v.assignees) ids.add(a.id);
      byChannel.set(v.task.channelId, ids);
    }
    const canView = new Map<bigint, Set<bigint>>();
    for (const [channelId, ids] of byChannel)
      canView.set(
        channelId,
        await this.permissions.whoCan(
          [...ids],
          { channelId },
          Permission.VIEW_CHANNEL,
        ),
      );
    return views.map((v) => toTask(v, canView.get(v.task.channelId)!));
  }
}

const statusOf = (code: number) => (['todo', 'doing', 'done'] as const)[code]!;

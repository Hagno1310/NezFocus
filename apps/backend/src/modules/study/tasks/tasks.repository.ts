import { Inject, Injectable } from '@nestjs/common';
import {
  and,
  asc,
  desc,
  eq,
  gt,
  inArray,
  isNull,
  lt,
  lte,
  or,
  sql,
} from 'drizzle-orm';
import { DB, type Db, type Tx } from '../../../db/db.module.js';
import {
  channels,
  serverMembers,
  servers,
} from '../../servers/servers.schema.js';
import { shownUser } from '../../users/shown-user.js';
import { users } from '../../users/users.schema.js';
import {
  TaskStatusCode,
  taskAssignees,
  taskHistory,
  tasks,
  type TaskHistoryAction,
  type TaskHistoryRow,
  type TaskHistoryValue,
  type TaskRow,
} from './tasks.schema.js';

export type Person = {
  id: bigint;
  username: string | null;
  displayName: string | null;
  avatarKey: string | null;
};

// The channel a task lives in, as the board needs it.
export type BoardChannel = {
  id: bigint;
  serverId: bigint;
  type: number;
  name: string | null;
  serverName: string;
  taskBoardEnabled: boolean;
};

export type TaskView = {
  task: TaskRow;
  channel: BoardChannel;
  creator: Person & { isMember: boolean };
  assignees: (Person & { addedAt: Date })[];
};

export type HistoryView = TaskHistoryRow & {
  actor: Person | null;
  user: Person | null; // assignee_added / assignee_removed
};

const person = {
  id: users.id,
  username: shownUser.username,
  displayName: shownUser.displayName,
  avatarKey: shownUser.avatarKey,
};

const boardChannel = {
  id: channels.id,
  serverId: sql<bigint>`${channels.serverId}`.mapWith(channels.serverId),
  type: channels.type,
  name: channels.name,
  serverName: servers.name,
  taskBoardEnabled: channels.taskBoardEnabled,
};

const open = sql`${tasks.status} <> ${TaskStatusCode.done}`;

@Injectable()
export class TasksRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  // A live server channel, deleted ones left out.
  async channel(channelId: bigint): Promise<BoardChannel | undefined> {
    const [row] = await this.db
      .select(boardChannel)
      .from(channels)
      .innerJoin(servers, eq(servers.id, channels.serverId))
      .where(
        and(
          eq(channels.id, channelId),
          isNull(channels.deletedAt),
          isNull(servers.deletedAt),
        ),
      );
    return row;
  }

  async people(ids: bigint[]): Promise<Map<bigint, Person>> {
    if (!ids.length) return new Map();
    const rows = await this.db
      .select(person)
      .from(users)
      .where(inArray(users.id, ids));
    return new Map(rows.map((p) => [p.id, p]));
  }

  // REQ-AUTH-10 (40303): an account waiting for deletion is never added.
  async goneAccounts(ids: bigint[]): Promise<Set<bigint>> {
    if (!ids.length) return new Set();
    const rows = await this.db
      .select({ id: users.id })
      .from(users)
      .where(
        and(
          inArray(users.id, ids),
          inArray(users.accountStatus, ['pending_deletion', 'deleted']),
        ),
      );
    return new Set(rows.map((r) => r.id));
  }

  // Live tasks with their channel, creator and assignees; order kept from `ids`.
  async views(ids: bigint[], tx: Db | Tx = this.db): Promise<TaskView[]> {
    if (!ids.length) return [];
    const rows = await tx
      .select({
        task: tasks,
        channel: boardChannel,
        creator: person,
        isMember: sql<boolean>`${serverMembers.userId} IS NOT NULL`,
      })
      .from(tasks)
      .innerJoin(channels, eq(channels.id, tasks.channelId))
      .innerJoin(servers, eq(servers.id, tasks.serverId))
      .innerJoin(users, eq(users.id, tasks.createdBy))
      .leftJoin(
        serverMembers,
        and(
          eq(serverMembers.serverId, tasks.serverId),
          eq(serverMembers.userId, tasks.createdBy),
        ),
      )
      .where(and(inArray(tasks.id, ids), isNull(tasks.deletedAt)));
    const assignees = await tx
      .select({
        taskId: taskAssignees.taskId,
        addedAt: taskAssignees.addedAt,
        ...person,
      })
      .from(taskAssignees)
      .innerJoin(users, eq(users.id, taskAssignees.userId))
      .where(inArray(taskAssignees.taskId, ids))
      .orderBy(asc(taskAssignees.addedAt), asc(taskAssignees.userId));
    const byTask = new Map<bigint, TaskView['assignees']>();
    for (const { taskId, ...a } of assignees)
      byTask.set(taskId, [...(byTask.get(taskId) ?? []), a]);
    const found = new Map(
      rows.map((r) => [
        r.task.id,
        {
          task: r.task,
          channel: r.channel,
          creator: { ...r.creator, isMember: r.isMember },
          assignees: byTask.get(r.task.id) ?? [],
        },
      ]),
    );
    return ids.flatMap((id) => found.get(id) ?? []);
  }

  async view(id: bigint, tx: Db | Tx = this.db) {
    return (await this.views([id], tx))[0];
  }

  // Locks the channel's tasks for a count-then-write (500 open, REQ-STUDY-06).
  async inChannel<T>(channelId: bigint, work: (tx: Tx) => Promise<T>) {
    return this.db.transaction(async (tx) => {
      await tx.execute(sql`SELECT pg_advisory_xact_lock(${channelId})`);
      return work(tx);
    });
  }

  async countOpen(channelId: bigint, tx: Db | Tx = this.db) {
    const [row] = await tx
      .select({ n: sql<number>`count(*)::int` })
      .from(tasks)
      .where(
        and(eq(tasks.channelId, channelId), isNull(tasks.deletedAt), open),
      );
    return row!.n;
  }

  async insert(tx: Tx, row: typeof tasks.$inferInsert) {
    await tx.insert(tasks).values(row);
  }

  async update(
    tx: Db | Tx,
    id: bigint,
    set: Partial<typeof tasks.$inferInsert>,
  ) {
    await tx.update(tasks).set(set).where(eq(tasks.id, id));
  }

  // Already there: nothing (two "Tôi làm" at once both land, DEC-25).
  async addAssignees(
    tx: Db | Tx,
    taskId: bigint,
    rows: { userId: bigint; addedBy: bigint; addedAt: Date }[],
  ): Promise<bigint[]> {
    if (!rows.length) return [];
    const added = await tx
      .insert(taskAssignees)
      .values(rows.map((r) => ({ ...r, taskId })))
      .onConflictDoNothing()
      .returning({ userId: taskAssignees.userId });
    return added.map((r) => r.userId);
  }

  async removeAssignee(tx: Db | Tx, taskId: bigint, userId: bigint) {
    const gone = await tx
      .delete(taskAssignees)
      .where(
        and(eq(taskAssignees.taskId, taskId), eq(taskAssignees.userId, userId)),
      )
      .returning({ userId: taskAssignees.userId });
    return gone.length > 0;
  }

  async history(
    tx: Db | Tx,
    rows: {
      id: bigint;
      taskId: bigint;
      actorId: bigint | null;
      action: TaskHistoryAction;
      oldValue?: TaskHistoryValue;
      newValue?: TaskHistoryValue;
      createdAt: Date;
    }[],
  ) {
    if (rows.length) await tx.insert(taskHistory).values(rows);
  }

  // Newest first.
  async historyOf(
    taskId: bigint,
    before: bigint | undefined,
    limit: number,
  ): Promise<HistoryView[]> {
    const rows = await this.db
      .select()
      .from(taskHistory)
      .where(
        and(
          eq(taskHistory.taskId, taskId),
          before === undefined ? undefined : lt(taskHistory.id, before),
        ),
      )
      .orderBy(desc(taskHistory.id))
      .limit(limit);
    const ids = new Set<bigint>();
    for (const r of rows) {
      if (r.actorId !== null) ids.add(r.actorId);
      const user = userOf(r);
      if (user !== null) ids.add(user);
    }
    const people = await this.people([...ids]);
    return rows.map((r) => {
      const user = userOf(r);
      return {
        ...r,
        actor: r.actorId === null ? null : (people.get(r.actorId) ?? null),
        user: user === null ? null : (people.get(user) ?? null),
      };
    });
  }

  // REQ-STUDY-08: channels (board on, alive) holding tasks of mine — assigned to me, or created
  // by me and given to nobody. Who may still view them is the service's call.
  async mineChannels(userId: bigint, serverId?: bigint): Promise<bigint[]> {
    const rows = await this.db
      .selectDistinct({ id: tasks.channelId })
      .from(tasks)
      .innerJoin(channels, eq(channels.id, tasks.channelId))
      .innerJoin(servers, eq(servers.id, tasks.serverId))
      .where(
        and(
          isNull(tasks.deletedAt),
          isNull(channels.deletedAt),
          isNull(servers.deletedAt),
          eq(channels.taskBoardEnabled, true),
          serverId === undefined ? undefined : eq(tasks.serverId, serverId),
          mineOf(userId),
        ),
      );
    return rows.map((r) => r.id);
  }

  // Open tasks of the scope (todo, doing), title matching `q` when given.
  async openIds(scope: TaskScope, q?: string): Promise<bigint[]> {
    const rows = await this.db
      .select({ id: tasks.id })
      .from(tasks)
      .where(and(scopeOf(scope), isNull(tasks.deletedAt), open, matching(q)));
    return rows.map((r) => r.id);
  }

  async countDone(scope: TaskScope, q?: string) {
    const [row] = await this.db
      .select({ n: sql<number>`count(*)::int` })
      .from(tasks)
      .where(
        and(
          scopeOf(scope),
          isNull(tasks.deletedAt),
          eq(tasks.status, TaskStatusCode.done),
          matching(q),
        ),
      );
    return row!.n;
  }

  // DEC-40: done ones newest first; after = the last (completed_at, id) of the page before.
  async doneIds(
    scope: TaskScope,
    q: string | undefined,
    after: { at: Date; id: bigint } | undefined,
    limit: number,
  ) {
    const rows = await this.db
      .select({ id: tasks.id, completedAt: tasks.completedAt })
      .from(tasks)
      .where(
        and(
          scopeOf(scope),
          isNull(tasks.deletedAt),
          eq(tasks.status, TaskStatusCode.done),
          matching(q),
          after &&
            or(
              lt(tasks.completedAt, after.at),
              and(eq(tasks.completedAt, after.at), lt(tasks.id, after.id)),
            ),
        ),
      )
      .orderBy(desc(tasks.completedAt), desc(tasks.id))
      .limit(limit);
    return rows;
  }

  // Tasks of a server where the user is an assignee (leaving it, REQ-STUDY-06 AC5).
  async assignedIn(serverId: bigint, userId: bigint): Promise<bigint[]> {
    const rows = await this.db
      .select({ id: tasks.id })
      .from(taskAssignees)
      .innerJoin(tasks, eq(tasks.id, taskAssignees.taskId))
      .where(
        and(
          eq(taskAssignees.userId, userId),
          eq(tasks.serverId, serverId),
          isNull(tasks.deletedAt),
        ),
      );
    return rows.map((r) => r.id);
  }

  // Every server where the user is an assignee (account purge).
  async assignedAnywhere(userId: bigint) {
    return this.db
      .select({ id: tasks.id, serverId: tasks.serverId })
      .from(taskAssignees)
      .innerJoin(tasks, eq(tasks.id, taskAssignees.taskId))
      .where(and(eq(taskAssignees.userId, userId), isNull(tasks.deletedAt)));
  }

  async assigneeCount(tx: Db | Tx, taskId: bigint) {
    const [row] = await tx
      .select({ n: sql<number>`count(*)::int` })
      .from(taskAssignees)
      .where(eq(taskAssignees.taskId, taskId));
    return row!.n;
  }

  // Not a member any more: the channel is out of reach whatever the overwrites say.
  async memberIds(serverId: bigint, ids: bigint[]): Promise<Set<bigint>> {
    if (!ids.length) return new Set();
    const rows = await this.db
      .select({ id: serverMembers.userId })
      .from(serverMembers)
      .where(
        and(
          eq(serverMembers.serverId, serverId),
          inArray(serverMembers.userId, ids),
        ),
      );
    return new Set(rows.map((r) => r.id));
  }

  // REQ-STUDY-06 nhắc hạn: open tasks on a board that is on, a mark passed and not sent.
  async reminderCandidates(now: Date, limit = 500): Promise<bigint[]> {
    const within = (hours: number) =>
      new Date(now.getTime() + hours * 3_600_000);
    const rows = await this.db
      .select({ id: tasks.id })
      .from(tasks)
      .innerJoin(channels, eq(channels.id, tasks.channelId))
      .innerJoin(servers, eq(servers.id, tasks.serverId))
      .where(
        and(
          isNull(tasks.deletedAt),
          open,
          gt(tasks.dueAt, now),
          or(
            and(isNull(tasks.reminded24hAt), lte(tasks.dueAt, within(24))),
            and(isNull(tasks.reminded2hAt), lte(tasks.dueAt, within(2))),
          ),
          eq(channels.taskBoardEnabled, true),
          isNull(channels.deletedAt),
          isNull(servers.deletedAt),
        ),
      )
      .orderBy(asc(tasks.dueAt))
      .limit(limit);
    return rows.map((r) => r.id);
  }

  // Only one sweep (one backend instance) sends a given reminder.
  async claimReminder(
    id: bigint,
    mark: { reminded24hAt?: Date; reminded2hAt?: Date },
  ): Promise<boolean> {
    const rows = await this.db
      .update(tasks)
      .set(mark)
      .where(
        and(
          eq(tasks.id, id),
          mark.reminded24hAt ? isNull(tasks.reminded24hAt) : undefined,
          mark.reminded2hAt ? isNull(tasks.reminded2hAt) : undefined,
        ),
      )
      .returning({ id: tasks.id });
    return rows.length > 0;
  }
}

// One channel's Task Board, or my tasks (REQ-STUDY-08) among channels I may view.
export type TaskScope =
  { channelId: bigint } | { mine: bigint; channelIds: bigint[] };

const mineOf = (userId: bigint) =>
  sql`(EXISTS (SELECT 1 FROM ${taskAssignees} WHERE ${taskAssignees.taskId} = ${tasks.id} AND ${taskAssignees.userId} = ${userId}) OR (${tasks.createdBy} = ${userId} AND NOT EXISTS (SELECT 1 FROM ${taskAssignees} WHERE ${taskAssignees.taskId} = ${tasks.id})))`;

const scopeOf = (scope: TaskScope) =>
  'channelId' in scope
    ? eq(tasks.channelId, scope.channelId)
    : and(inArray(tasks.channelId, scope.channelIds), mineOf(scope.mine));

const matching = (q?: string) =>
  q
    ? sql`${tasks.titleSearch} LIKE ${`%${escapeLike(q)}%`} ESCAPE '\\'`
    : undefined;

const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

const userOf = (r: TaskHistoryRow): bigint | null => {
  const v = (r.newValue ?? r.oldValue) as TaskHistoryValue;
  return v && typeof v === 'object' ? BigInt(v.user_id) : null;
};

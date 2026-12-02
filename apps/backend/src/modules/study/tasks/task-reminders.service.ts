import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Permission, type TaskReminderWindow } from '@nezfocus/shared';
import { Clock } from '../../../common/clock.js';
import { MessagesService } from '../../messaging/messages.service.js';
import { NotificationService } from '../../notifications/notification-service.js';
import { PermissionService } from '../../permissions/permission.service.js';
import { reminderAt } from './task-reminders.js';
import { TasksRepository } from './tasks.repository.js';
import { TaskStatusCode } from './tasks.schema.js';

const SWEEP_EVERY_MS = 60_000;

// REQ-STUDY-06 nhắc hạn: 24 hours and 2 hours before the deadline, to every assignee who
// still views the channel, else the creator; plus the TASK_REMINDER line (REQ-MSG-11).
@Injectable()
export class TaskRemindersService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger('TaskReminders');
  private sweeper?: ReturnType<typeof setInterval>;

  constructor(
    private readonly repo: TasksRepository,
    private readonly permissions: PermissionService,
    private readonly inbox: NotificationService,
    private readonly messages: MessagesService,
    private readonly clock: Clock,
  ) {}

  onModuleInit() {
    this.sweeper = setInterval(
      () =>
        void this.sweep().catch((err: unknown) =>
          this.logger.error('task reminders', err),
        ),
      SWEEP_EVERY_MS,
    );
    this.sweeper.unref();
  }

  onModuleDestroy() {
    clearInterval(this.sweeper);
  }

  async sweep(now = this.clock.now()) {
    for (const id of await this.repo.reminderCandidates(now))
      await this.remind(id, now).catch((err: unknown) =>
        this.logger.error(`task ${id} reminder`, err),
      );
  }

  // The reminder sent, or null: done, board off, deleted, no mark due, sent already.
  async remind(
    taskId: bigint,
    now = this.clock.now(),
  ): Promise<TaskReminderWindow | null> {
    const view = await this.repo.view(taskId);
    if (
      !view ||
      view.task.status === TaskStatusCode.done ||
      !view.channel.taskBoardEnabled
    )
      return null;
    const due = reminderAt(view.task, now);
    if (!due || !(await this.repo.claimReminder(taskId, due.mark))) return null;
    if (!due.send) return null;
    const { task } = view;
    const scope = { channelId: task.channelId };
    const viewers = await this.permissions.whoCan(
      view.assignees.map((a) => a.id),
      scope,
      Permission.VIEW_CHANNEL,
    );
    // AC8: an assignee who lost VIEW_CHANNEL is skipped; nobody left → the creator.
    const assignees = view.assignees
      .filter((a) => viewers.has(a.id))
      .map((a) => a.id);
    const unassigned = assignees.length === 0;
    let to = assignees;
    if (unassigned)
      to = (await this.permissions.can(
        task.createdBy,
        scope,
        Permission.VIEW_CHANNEL,
      ))
        ? [task.createdBy]
        : [];
    for (const userId of to)
      await this.inbox.create(
        userId,
        'task_reminder',
        {
          task_id: task.id.toString(),
          server_id: task.serverId.toString(),
          channel_id: task.channelId.toString(),
          title: task.title,
          due_at: task.dueAt!.toISOString(),
          window: due.send,
          unassigned,
        },
        { task_id: task.id },
      );
    // AC14: names in plain text, so no mention item and no mention_count.
    await this.messages.createSystemMessage(
      task.channelId,
      task.createdBy,
      'task_reminder',
      {
        task_id: task.id.toString(),
        title: task.title,
        window: due.send,
        user_ids: (unassigned ? [task.createdBy] : assignees).map(String),
      },
    );
    return due.send;
  }
}

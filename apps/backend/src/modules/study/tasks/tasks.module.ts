import { Module } from '@nestjs/common';
import { MessagingModule } from '../../messaging/messaging.module.js';
import { ServersModule } from '../../servers/servers.module.js';
import { TaskRemindersService } from './task-reminders.service.js';
import { TasksController } from './tasks.controller.js';
import { TasksListener } from './tasks.listener.js';
import { TasksRepository } from './tasks.repository.js';
import { TasksService } from './tasks.service.js';

// REQ-STUDY-06 / 08: Task Board and Việc cần làm (Study context, SRS 7.1.1).
@Module({
  imports: [ServersModule, MessagingModule],
  controllers: [TasksController],
  providers: [
    TasksRepository,
    TasksService,
    TasksListener,
    TaskRemindersService,
  ],
  exports: [TasksService], // account purge (REQ-AUTH-10) drops the user as an assignee
})
export class TasksModule {}

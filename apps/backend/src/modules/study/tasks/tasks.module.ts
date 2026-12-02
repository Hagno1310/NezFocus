import { Module } from '@nestjs/common';
import { ServersModule } from '../../servers/servers.module.js';
import { TasksController } from './tasks.controller.js';
import { TasksListener } from './tasks.listener.js';
import { TasksRepository } from './tasks.repository.js';
import { TasksService } from './tasks.service.js';

// REQ-STUDY-06 / 08: Task Board and Việc cần làm (Study context, SRS 7.1.1).
@Module({
  imports: [ServersModule],
  controllers: [TasksController],
  providers: [TasksRepository, TasksService, TasksListener],
  exports: [TasksService], // account purge (REQ-AUTH-10) drops the user as an assignee
})
export class TasksModule {}

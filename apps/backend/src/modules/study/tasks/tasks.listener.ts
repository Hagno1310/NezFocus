import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { MEMBER_LEFT, type MemberLeft } from '../../servers/member-events.js';
import { TasksService } from './tasks.service.js';

@Injectable()
export class TasksListener {
  constructor(private readonly tasks: TasksService) {}

  // REQ-STUDY-06 AC5: leave, kick or ban drops them as an assignee.
  @OnEvent(MEMBER_LEFT, { promisify: true })
  async memberLeft({ serverId, userId }: MemberLeft) {
    await this.tasks.leftServer(serverId, userId);
  }
}

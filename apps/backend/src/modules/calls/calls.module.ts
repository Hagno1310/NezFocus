import { Global, Module } from '@nestjs/common';
import { ServersModule } from '../servers/servers.module.js';
import { BullCallScheduler, CallTimerWorker } from './call.queue.js';
import { CallsController } from './calls.controller.js';
import { CallsListener } from './calls.listener.js';
import { CallsRepository } from './calls.repository.js';
import { CallScheduler, CallsService } from './calls.service.js';
import { CallMembership } from '../voice/call-membership.js';

// Global: voice asks CallsService.canJoin for a `call:<id>` token.
@Global()
@Module({
  imports: [ServersModule],
  controllers: [CallsController],
  providers: [
    CallsRepository,
    CallsService,
    CallsListener,
    { provide: CallScheduler, useClass: BullCallScheduler },
    CallTimerWorker,
    { provide: CallMembership, useClass: CallsRepository },
  ],
  exports: [CallsService, CallMembership],
})
export class CallsModule {}

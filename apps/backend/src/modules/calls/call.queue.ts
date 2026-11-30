import {
  Injectable,
  Logger,
  OnApplicationShutdown,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue, Worker } from 'bullmq';
import { CallScheduler, CallsService } from './calls.service.js';

const QUEUE = 'call-timers';
type CallJob = { id: string; user?: string };

// SRS 7.3.6 pattern: one delayed job per check; a stale one finds the call moved on.
@Injectable()
export class BullCallScheduler
  extends CallScheduler
  implements OnApplicationShutdown
{
  private readonly queue: Queue<CallJob>;

  constructor(config: ConfigService) {
    super();
    this.queue = new Queue<CallJob>(QUEUE, {
      connection: { url: config.getOrThrow<string>('REDIS_URL') },
    });
  }

  ring(callId: bigint, at: Date) {
    return this.add('ring', { id: callId.toString() }, at);
  }

  media(callId: bigint, at: Date) {
    return this.add('media', { id: callId.toString() }, at);
  }

  reconnect(callId: bigint, userId: bigint, at: Date) {
    return this.add(
      'reconnect',
      { id: callId.toString(), user: userId.toString() },
      at,
    );
  }

  private async add(name: string, data: CallJob, at: Date) {
    await this.queue.add(name, data, {
      jobId: `${data.id}-${name}-${data.user ?? ''}-${at.getTime()}`,
      delay: Math.max(0, at.getTime() - Date.now()),
      removeOnComplete: true,
      removeOnFail: 100,
    });
  }

  async onApplicationShutdown() {
    await this.queue.close();
  }
}

@Injectable()
export class CallTimerWorker implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger('CallTimerWorker');
  private worker?: Worker<CallJob>;

  constructor(
    private readonly config: ConfigService,
    private readonly calls: CallsService,
  ) {}

  onModuleInit() {
    this.worker = new Worker<CallJob>(
      QUEUE,
      (job) => {
        const id = BigInt(job.data.id);
        if (job.name === 'ring') return this.calls.ringTimeout(id);
        if (job.name === 'media') return this.calls.mediaTimeout(id);
        return this.calls.reconnectTimeout(id, BigInt(job.data.user!));
      },
      { connection: { url: this.config.getOrThrow<string>('REDIS_URL') } },
    );
    this.worker.on('failed', (job, err) =>
      this.logger.error(`${job?.name} ${job?.data.id} failed: ${err.message}`),
    );
  }

  async onApplicationShutdown() {
    await this.worker?.close();
  }
}

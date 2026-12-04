import {
  Injectable,
  Logger,
  OnApplicationShutdown,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue, Worker } from 'bullmq';
import { Clock } from '../../common/clock.js';
import { NotificationsRepository } from './notifications.repository.js';

const QUEUE = 'inbox-cleanup';
const DAY_MS = 24 * 60 * 60 * 1000;
export const INBOX_KEEP_DAYS = 90; // REQ-NOTIF-05 "Lưu giữ"

// Scheduler (SRS 2.x, BullMQ): once a day, every instance registers the same scheduler id.
@Injectable()
export class InboxCleanup implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger('InboxCleanup');
  private queue?: Queue;
  private worker?: Worker;

  constructor(
    private readonly config: ConfigService,
    private readonly repo: NotificationsRepository,
    private readonly clock: Clock,
  ) {}

  async purge() {
    const cutoff = new Date(
      this.clock.now().getTime() - INBOX_KEEP_DAYS * DAY_MS,
    );
    return this.repo.purgeBefore(cutoff);
  }

  async onModuleInit() {
    const connection = { url: this.config.getOrThrow<string>('REDIS_URL') };
    this.queue = new Queue(QUEUE, { connection });
    await this.queue.upsertJobScheduler(
      'daily',
      { every: DAY_MS },
      { name: 'purge', opts: { removeOnComplete: true, removeOnFail: 10 } },
    );
    this.worker = new Worker(QUEUE, () => this.purge(), { connection });
    this.worker.on('failed', (_job, err) =>
      this.logger.error(`inbox cleanup failed: ${err.message}`),
    );
  }

  async onApplicationShutdown() {
    await this.worker?.close();
    await this.queue?.close();
  }
}

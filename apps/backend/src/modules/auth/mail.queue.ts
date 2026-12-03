import {
  Logger,
  type OnApplicationShutdown,
  type OnModuleInit,
} from '@nestjs/common';
import { Locale } from '@nezfocus/shared';
import { Worker, type JobsOptions } from 'bullmq';
import { AuthMailer, type ServerRemovedNotice } from './auth-mailer.js';
import { mailText, type Mail } from './mail-text.js';

export const MAIL_QUEUE = 'mail';
const DEFAULT_TIME_ZONE = 'Asia/Ho_Chi_Minh';

export type MailJob = {
  to: string;
  locale: Locale;
  timeZone: string;
  mail: Mail;
};

export type OutgoingMail = {
  from: string;
  to: string;
  subject: string;
  text: string;
};

export interface MailTransport {
  send(mail: OutgoingMail): Promise<void>;
}

export interface MailJobQueue {
  add(name: string, data: MailJob, opts: JobsOptions): Promise<unknown>;
  close(): Promise<void>;
}

export interface MailAccounts {
  mailPrefs(
    email: string,
  ): Promise<{ locale: string; timezone: string } | undefined>;
}

// SRS 5.7 Email provider: the request only queues the job; MailWorker talks to SMTP.
// Spec 01 › Email: the account's locale, else the request's, else vi.
export class QueueAuthMailer
  extends AuthMailer
  implements OnApplicationShutdown
{
  constructor(
    private readonly queue: MailJobQueue,
    private readonly accounts: MailAccounts,
    private readonly clock: { now(): Date },
    // Dev: LogAuthMailer, so the code still shows in the backend log (never in production).
    private readonly echo: AuthMailer | null,
    private readonly backoffMs = 5000,
  ) {
    super();
  }

  async sendSignInCode(email: string, code: string, language?: Locale) {
    await this.echo?.sendSignInCode(email, code, language);
    await this.enqueue(email, { kind: 'sign_in_code', code }, language);
  }

  async sendPasswordResetCode(email: string, code: string) {
    await this.echo?.sendPasswordResetCode(email, code);
    await this.enqueue(email, { kind: 'password_reset_code', code });
  }

  async sendNewDeviceAlert(
    email: string,
    device: { name?: string; platform: string },
  ) {
    await this.echo?.sendNewDeviceAlert(email, device);
    await this.enqueue(email, {
      kind: 'new_device',
      email,
      device,
      at: this.clock.now().toISOString(),
    });
  }

  async sendPasswordChanged(email: string) {
    await this.echo?.sendPasswordChanged(email);
    await this.enqueue(email, {
      kind: 'password_changed',
      email,
      at: this.clock.now().toISOString(),
    });
  }

  async sendServerRemoved(email: string, notice: ServerRemovedNotice) {
    await this.echo?.sendServerRemoved(email, notice);
    await this.enqueue(email, { kind: 'server_removed', ...notice });
  }

  async onApplicationShutdown() {
    await this.queue.close();
  }

  private async enqueue(to: string, mail: Mail, language?: Locale) {
    const account = await this.accounts.mailPrefs(to);
    const locale = account
      ? Locale.catch('vi').parse(account.locale)
      : (language ?? 'vi');
    await this.queue.add(
      mail.kind,
      {
        to,
        locale,
        timeZone: account?.timezone ?? DEFAULT_TIME_ZONE,
        mail,
      },
      {
        attempts: 3, // SRS 5.7 "retry 3 lần": three sends in all (spec 01 › Email)
        backoff: { type: 'exponential', delay: this.backoffMs },
        removeOnComplete: true,
        removeOnFail: true, // the job holds a sign-in code; the failure is in the log
      },
    );
  }
}

export async function deliverMail(
  job: MailJob,
  transport: MailTransport,
  from: string,
) {
  const { subject, text } = mailText(job.mail, job.locale, job.timeZone);
  await transport.send({ from, to: job.to, subject, text });
}

// Runs only when SMTP_HOST is set; otherwise LogAuthMailer queues nothing.
export class MailWorker implements OnModuleInit, OnApplicationShutdown {
  private worker?: Worker<MailJob>;

  constructor(
    private readonly options: {
      redisUrl: string;
      transport: MailTransport | null;
      from: string;
      queue?: string;
      logger?: Pick<Logger, 'warn' | 'error'>;
    },
  ) {}

  onModuleInit() {
    const { transport, from } = this.options;
    if (!transport) return;
    const logger = this.options.logger ?? new Logger('MailWorker');
    this.worker = new Worker<MailJob>(
      this.options.queue ?? MAIL_QUEUE,
      (job) => deliverMail(job.data, transport, from),
      { connection: { url: this.options.redisUrl }, concurrency: 5 },
    );
    this.worker.on('failed', (job, err) => {
      if (!job) return;
      const tries = job.opts.attempts ?? 1;
      const line = `${job.name} to ${job.data.to} failed (try ${job.attemptsMade}/${tries}): ${err.message}`;
      if (job.attemptsMade >= tries) logger.error(line);
      else logger.warn(line);
    });
  }

  async onApplicationShutdown() {
    await this.worker?.close();
  }
}

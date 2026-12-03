import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { vi } from 'vitest';
import { Clock } from '../src/common/clock.js';
import { AuthMailer } from '../src/modules/auth/auth-mailer.js';
import {
  MailWorker,
  QueueAuthMailer,
  type MailJob,
  type OutgoingMail,
} from '../src/modules/auth/mail.queue.js';
import { UsersRepository } from '../src/modules/users/users.repository.js';
import { createTestApp, device, http, uniqueEmail } from './helpers.js';

// P1-A6 (SRS 5.7): the request queues the email on the real Redis; a worker with a fake
// transport sends it, so CI needs no Mailpit. A queue of its own keeps other apps' workers away.
describe('Email through the BullMQ queue (e2e)', () => {
  let app: INestApplication;
  let queue: Queue<MailJob>;
  let worker: MailWorker;
  const sent: OutgoingMail[] = [];
  const logger = { warn: vi.fn(), error: vi.fn() };
  let smtp: (mail: OutgoingMail) => Promise<void> = async (m) => {
    sent.push(m);
  };

  beforeAll(async () => {
    const name = `mail-e2e-${randomUUID()}`;
    ({ app } = await createTestApp((b) =>
      b.overrideProvider(AuthMailer).useFactory({
        inject: [UsersRepository, Clock],
        // The queue needs REDIS_URL, which the app reads first: reach it lazily.
        factory: (users: UsersRepository, clock: Clock) =>
          new QueueAuthMailer(
            { add: (...args) => queue.add(...args), close: async () => {} },
            users,
            clock,
            null,
            10,
          ),
      }),
    ));
    const redisUrl = app.get(ConfigService).getOrThrow<string>('REDIS_URL');
    queue = new Queue<MailJob>(name, { connection: { url: redisUrl } });
    worker = new MailWorker({
      redisUrl,
      queue: name,
      from: 'NezFocus <no-reply@nezfocus.test>',
      transport: { send: (m) => smtp(m) },
      logger,
    });
    worker.onModuleInit();
  });

  afterAll(async () => {
    await worker.onApplicationShutdown();
    await queue.obliterate({ force: true });
    await queue.close();
    await app.close();
  });

  it('AC1: the request answers before SMTP does; the email arrives in the request language', async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    smtp = async (m) => {
      await gate; // an SMTP server that has not answered yet
      sent.push(m);
    };
    const email = uniqueEmail('binh');
    await http(app)
      .post('/auth/email-code')
      .set('Accept-Language', 'en')
      .send({ email, device: device() })
      .expect(200);
    expect(sent.filter((m) => m.to === email)).toEqual([]);

    release();
    await vi.waitFor(
      () => expect(sent.some((m) => m.to === email)).toBe(true),
      {
        timeout: 5000,
      },
    );
    const mail = sent.find((m) => m.to === email)!;
    expect(mail.subject).toMatch(/^\d{6} is your NezFocus code$/);
    expect(mail.text).not.toMatch(/:\/\/|www\./);
  });

  it('AC1: a send failing three times is logged as an error; the request still succeeded', async () => {
    smtp = async () => {
      throw new Error('421 mailbox busy');
    };
    const email = uniqueEmail('chi');
    await http(app)
      .post('/auth/email-code')
      .send({ email, device: device() })
      .expect(200);

    await vi.waitFor(
      () =>
        expect(logger.error).toHaveBeenCalledWith(
          expect.stringContaining(`sign_in_code to ${email} failed (try 3/3)`),
        ),
      { timeout: 5000 },
    );
    expect(logger.warn).toHaveBeenCalledTimes(2);
  });
});

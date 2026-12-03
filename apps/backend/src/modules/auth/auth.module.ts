import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { Queue } from 'bullmq';
import { Clock } from '../../common/clock.js';
import { UsersModule } from '../users/users.module.js';
import { UsersRepository } from '../users/users.repository.js';
import { AuthMailer, LogAuthMailer } from './auth-mailer.js';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { EmailCodeRepository } from './email-code.repository.js';
import { EmailCodeService } from './email-code.service.js';
import { LoginLimiter } from './login-limiter.js';
import { SmtpMailTransport } from './mail-transport.js';
import {
  MAIL_QUEUE,
  MailWorker,
  QueueAuthMailer,
  type MailJob,
} from './mail.queue.js';
import { PasswordHasher } from './password-hasher.js';
import { SessionRepository } from './session.repository.js';
import { SessionService } from './session.service.js';
import { TokenService } from './token.service.js';

// P1-A6: SMTP_HOST set → real email through the BullMQ `mail` queue; unset (tests, CI, a PC
// without Mailpit) → LogAuthMailer prints it. Production refuses to boot without it (env.ts).
const mailProviders = [
  {
    provide: AuthMailer,
    inject: [ConfigService, UsersRepository, Clock],
    useFactory: (
      config: ConfigService,
      users: UsersRepository,
      clock: Clock,
    ): AuthMailer => {
      const log = new LogAuthMailer();
      if (!config.get<string>('SMTP_HOST')) return log;
      const queue = new Queue<MailJob>(MAIL_QUEUE, {
        connection: { url: config.getOrThrow<string>('REDIS_URL') },
      });
      const production = config.get<string>('NODE_ENV') === 'production';
      return new QueueAuthMailer(queue, users, clock, production ? null : log);
    },
  },
  {
    provide: MailWorker,
    inject: [ConfigService],
    useFactory: (config: ConfigService) => {
      const host = config.get<string>('SMTP_HOST');
      return new MailWorker({
        redisUrl: config.getOrThrow<string>('REDIS_URL'),
        from:
          config.get<string>('MAIL_FROM') ?? 'NezFocus <no-reply@localhost>',
        transport: host
          ? new SmtpMailTransport({
              host,
              port: config.getOrThrow<number>('SMTP_PORT'),
              user: config.get<string>('SMTP_USER'),
              pass: config.get<string>('SMTP_PASS'),
            })
          : null,
      });
    },
  },
];

@Module({
  imports: [UsersModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    EmailCodeService,
    EmailCodeRepository,
    SessionService,
    SessionRepository,
    TokenService,
    PasswordHasher,
    LoginLimiter,
    ...mailProviders,
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
  // The Gateway checks IDENTIFY / RESUME tokens the same way (P0-5.2); AuthService asks for
  // the password again (SRV-05 transfer, AUTH-10 delete). The admin web signs in with the same
  // hashing and limits (REQ-ADMIN-01).
  exports: [
    TokenService,
    SessionRepository,
    AuthService,
    SessionService,
    PasswordHasher,
    LoginLimiter,
    AuthMailer, // REQ-ADMIN-05: the server-removed email
  ],
})
export class AuthModule {}

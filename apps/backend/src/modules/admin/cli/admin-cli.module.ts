import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CommonModule } from '../../../common/common.module.js';
import { SnowflakeGenerator } from '../../../common/snowflake.js';
import { DbModule } from '../../../db/db.module.js';
import { PasswordHasher } from '../../auth/password-hasher.js';
import { AdminAccountsRepository } from '../admin-accounts.repository.js';
import { AdminAccountsService } from '../admin-accounts.service.js';
import { AdminSessionsRepository } from '../admin-sessions.repository.js';

// The server uses WORKER_ID (0 by default); the CLI may run beside it, so its ids get their own
// worker slot.
const CLI_WORKER_ID = 1023;

// Only what the menu needs: no HTTP, Gateway, Redis or workers.
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), CommonModule, DbModule],
  providers: [
    AdminAccountsService,
    AdminAccountsRepository,
    AdminSessionsRepository,
    PasswordHasher,
    {
      provide: SnowflakeGenerator,
      useValue: new SnowflakeGenerator(CLI_WORKER_ID),
    },
  ],
})
export class AdminCliModule {}

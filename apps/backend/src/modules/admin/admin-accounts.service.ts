import { Injectable } from '@nestjs/common';
import {
  ADMIN_NAME_MAX,
  checkPassword,
  Email,
  type PasswordIssue,
} from '@nezfocus/shared';
import { Clock } from '../../common/clock.js';
import { SnowflakeGenerator } from '../../common/snowflake.js';
import type { Tx } from '../../db/db.module.js';
import { PasswordHasher } from '../auth/password-hasher.js';
import { AdminAccountsRepository } from './admin-accounts.repository.js';
import { AdminSessionsRepository } from './admin-sessions.repository.js';
import type { AdminAccountRow, PlatformAuditAction } from './admin.schema.js';

export type AdminAccountProblem =
  | { code: 'EMAIL_INVALID' }
  | { code: 'EMAIL_TAKEN' }
  | { code: 'NAME_INVALID' }
  | { code: 'NAME_TAKEN' }
  | { code: 'PASSWORD_RULES'; issues: PasswordIssue[] }
  | { code: 'NOT_FOUND' };

// The CLI menu shows these and asks again (SRS 4.11).
export class AdminAccountError extends Error {
  constructor(readonly problem: AdminAccountProblem) {
    super(problem.code);
  }
}

// SRS 4.11: names clash ignoring case but not accents ("Hiếu" = "hiếu", "Hiếu" ≠ "Hiểu").
export const adminNameKey = (name: string) =>
  name.normalize('NFC').toLocaleLowerCase('vi');

// Everything the CLI menu (SRS 4.11) does to admin accounts. Each change writes its
// platform_audit_logs row in the same transaction, actor NULL = "Người vận hành (CLI)"
// (REQ-ADMIN-06 AC2), never with the password.
@Injectable()
export class AdminAccountsService {
  constructor(
    private readonly accounts: AdminAccountsRepository,
    private readonly sessions: AdminSessionsRepository,
    private readonly hasher: PasswordHasher,
    private readonly ids: SnowflakeGenerator,
    private readonly clock: Clock,
  ) {}

  list(): Promise<AdminAccountRow[]> {
    return this.accounts.list();
  }

  async create(input: {
    email: string;
    displayName: string;
    password: string;
  }): Promise<AdminAccountRow> {
    const parsed = Email.safeParse(input.email);
    if (!parsed.success) throw new AdminAccountError({ code: 'EMAIL_INVALID' });
    const email = parsed.data;
    // A user account with the same email is fine: the two never meet (DEC-44).
    if (await this.accounts.findByEmail(email))
      throw new AdminAccountError({ code: 'EMAIL_TAKEN' });
    const displayName = await this.freeName(input.displayName);
    const passwordHash = await this.newPasswordHash(input.password);

    const now = this.clock.now();
    const id = this.ids.next();
    await this.accounts.transaction(async (tx) => {
      await this.accounts.insert(tx, {
        id,
        email,
        displayName,
        passwordHash,
        createdAt: now,
      });
      await this.audit(tx, 'ADMIN_CREATE', id, {
        email,
        display_name: displayName,
      });
    });
    return (await this.accounts.findById(id))!;
  }

  // REQ-ADMIN-01 AC4, AC6: every browser signed in as this admin is sent back to sign-in.
  async setPassword(adminId: bigint, password: string): Promise<void> {
    await this.existing(adminId);
    const passwordHash = await this.newPasswordHash(password);
    await this.accounts.transaction(async (tx) => {
      await this.accounts.update(tx, adminId, { passwordHash });
      await this.sessions.revokeAll(
        tx,
        adminId,
        'password_reset',
        this.clock.now(),
      );
      await this.audit(tx, 'ADMIN_PASSWORD_SET', adminId);
    });
  }

  async rename(adminId: bigint, name: string): Promise<void> {
    const admin = await this.existing(adminId);
    const displayName = await this.freeName(name, adminId);
    if (displayName === admin.displayName) return;
    await this.accounts.transaction(async (tx) => {
      await this.accounts.update(tx, adminId, { displayName });
      await this.audit(tx, 'ADMIN_RENAME', adminId, {
        old_name: admin.displayName,
        new_name: displayName,
      });
    });
  }

  // Never deletes: the log keeps naming who did what (SRS 8.2).
  async setDisabled(adminId: bigint, disabled: boolean): Promise<void> {
    const admin = await this.existing(adminId);
    if (!!admin.disabledAt === disabled) return;
    const now = this.clock.now();
    await this.accounts.transaction(async (tx) => {
      await this.accounts.update(tx, adminId, {
        disabledAt: disabled ? now : null,
      });
      if (disabled) await this.sessions.revokeAll(tx, adminId, 'disabled', now);
      await this.audit(
        tx,
        disabled ? 'ADMIN_DISABLE' : 'ADMIN_ENABLE',
        adminId,
      );
    });
  }

  private async existing(adminId: bigint) {
    const admin = await this.accounts.findById(adminId);
    if (!admin) throw new AdminAccountError({ code: 'NOT_FOUND' });
    return admin;
  }

  private async freeName(name: string, self?: bigint) {
    const displayName = name.normalize('NFC').trim();
    if (!displayName || [...displayName].length > ADMIN_NAME_MAX)
      throw new AdminAccountError({ code: 'NAME_INVALID' });
    const key = adminNameKey(displayName);
    const clash = (await this.accounts.list()).some(
      (a) => a.id !== self && adminNameKey(a.displayName) === key,
    );
    if (clash) throw new AdminAccountError({ code: 'NAME_TAKEN' });
    return displayName;
  }

  // DEC-37 only: the "not your username / email" rule (CR-28 #9) belongs to user accounts.
  private async newPasswordHash(password: string) {
    const issues = checkPassword(password);
    if (issues.length)
      throw new AdminAccountError({ code: 'PASSWORD_RULES', issues });
    return this.hasher.hash(password);
  }

  private audit(
    tx: Tx,
    actionType: PlatformAuditAction,
    adminId: bigint,
    details: Record<string, unknown> | null = null,
  ) {
    return this.accounts.audit(tx, {
      id: this.ids.next(),
      adminId: null,
      actionType,
      targetType: 'admin',
      targetId: adminId,
      details,
      createdAt: this.clock.now(),
    });
  }
}

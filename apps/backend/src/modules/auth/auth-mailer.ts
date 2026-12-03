import { Injectable, Logger } from '@nestjs/common';
import type { Locale } from '@nezfocus/shared';

// Emails sent by the auth flow. Abstract class = DI token; e2e tests swap in a capturing fake.
// Which one runs: auth.module (SMTP_HOST set → QueueAuthMailer, else LogAuthMailer).
export abstract class AuthMailer {
  // REQ-AUTH-13: the email holds only the 6-digit code, never a link. `language` is the
  // request's Accept-Language, used when the email has no account yet (spec 01 › Email).
  abstract sendSignInCode(
    email: string,
    code: string,
    language?: Locale,
  ): Promise<void>;
  // REQ-AUTH-02: successful sign-in from a device this account has not used.
  abstract sendNewDeviceAlert(
    email: string,
    device: { name?: string; platform: string },
  ): Promise<void>;
  // REQ-AUTH-08: the reset code, only to an email that has an account.
  abstract sendPasswordResetCode(email: string, code: string): Promise<void>;
  // REQ-AUTH-08 AC4, AUTH-14 AC1: the password was reset or changed.
  abstract sendPasswordChanged(email: string): Promise<void>;
  // REQ-ADMIN-05: the Owner of a server an admin removed, same words as `server_removed`.
  abstract sendServerRemoved(
    email: string,
    notice: ServerRemovedNotice,
  ): Promise<void>;
}

export type ServerRemovedNotice = {
  serverName: string;
  reason: string; // ReportReason code
  message: string | null;
};

// Prints what would be sent, codes included. Never runs in production: env.ts refuses to
// boot there without SMTP_HOST, and QueueAuthMailer echoes through it only outside production.
@Injectable()
export class LogAuthMailer extends AuthMailer {
  private readonly logger = new Logger('AuthMailer');

  async sendSignInCode(email: string, code: string) {
    this.logger.log(`sign-in code for ${email}: ${code}`);
  }

  async sendPasswordResetCode(email: string, code: string) {
    this.logger.log(`password-reset code for ${email}: ${code}`);
  }

  async sendPasswordChanged(email: string) {
    this.logger.log(`password-changed notice for ${email}`);
  }

  async sendServerRemoved(email: string, notice: ServerRemovedNotice) {
    this.logger.log(
      `server-removed notice for ${email}: ${notice.serverName} (${notice.reason})`,
    );
  }

  async sendNewDeviceAlert(
    email: string,
    device: { name?: string; platform: string },
  ) {
    this.logger.log(
      `new-device alert for ${email}: ${device.name ?? 'unknown'} (${device.platform})`,
    );
  }
}

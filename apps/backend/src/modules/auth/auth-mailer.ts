import { Injectable, Logger } from '@nestjs/common';
import type { ClientPlatform, Locale, ReportReason } from '@nezfocus/shared';

// Emails of the account; auth.module picks QueueAuthMailer (SMTP_HOST set) or LogAuthMailer.
export abstract class AuthMailer {
  // REQ-AUTH-13: only the code, no link; `language` matters only for an email with no account.
  abstract sendSignInCode(
    email: string,
    code: string,
    language?: Locale,
  ): Promise<void>;
  // REQ-AUTH-02: successful sign-in from a device this account has not used.
  abstract sendNewDeviceAlert(
    email: string,
    device: SignInDevice,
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

export type SignInDevice = { name?: string; platform: ClientPlatform };

export type ServerRemovedNotice = {
  serverName: string;
  reason: ReportReason;
  message: string | null;
};

// Prints codes, so never in production: env.ts needs SMTP_HOST there and the echo is dev only.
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

  async sendNewDeviceAlert(email: string, device: SignInDevice) {
    this.logger.log(
      `new-device alert for ${email}: ${device.name ?? 'unknown'} (${device.platform})`,
    );
  }
}

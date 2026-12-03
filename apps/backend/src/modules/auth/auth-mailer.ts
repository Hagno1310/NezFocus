import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

// Emails sent by the auth flow. Abstract class = DI token; e2e tests swap in a capturing fake.
export abstract class AuthMailer {
  // REQ-AUTH-13: the email holds only the 6-digit code, never a link.
  abstract sendSignInCode(email: string, code: string): Promise<void>;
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

// ponytail: dev prints the code to the backend log; real mail (SMTP, queue) comes with P1-A6 (#196),
// the server-removed email too.
// Never prints codes in production: whoever reads the logs could sign in as anyone.
@Injectable()
export class LogAuthMailer extends AuthMailer {
  private readonly logger = new Logger('AuthMailer');
  private readonly showCodes: boolean;

  constructor(config: ConfigService) {
    super();
    this.showCodes = config.get<string>('NODE_ENV') !== 'production';
  }

  async sendSignInCode(email: string, code: string) {
    if (this.showCodes) this.logger.log(`sign-in code for ${email}: ${code}`);
    else
      this.logger.warn(
        `no mail provider: sign-in code for ${email} was not delivered`,
      );
  }

  async sendPasswordResetCode(email: string, code: string) {
    if (this.showCodes)
      this.logger.log(`password-reset code for ${email}: ${code}`);
    else
      this.logger.warn(
        `no mail provider: password-reset code for ${email} was not delivered`,
      );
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

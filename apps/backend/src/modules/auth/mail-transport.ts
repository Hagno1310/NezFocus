import { createTransport, type Transporter } from 'nodemailer';
import type { MailTransport, OutgoingMail } from './mail.queue.js';

// SRS 5.7: any provider that speaks SMTP (Brevo, Mailpit in dev); switching is env only.
export class SmtpMailTransport implements MailTransport {
  private readonly transporter: Transporter;

  constructor(options: {
    host: string;
    port: number;
    user?: string;
    pass?: string;
  }) {
    this.transporter = createTransport({
      host: options.host,
      port: options.port,
      secure: options.port === 465, // 587 and Mailpit's 1025 upgrade with STARTTLS if offered
      auth: options.user
        ? { user: options.user, pass: options.pass ?? '' }
        : undefined,
    });
  }

  async send(mail: OutgoingMail) {
    await this.transporter.sendMail(mail);
  }
}

import { describe, expect, it, vi } from 'vitest';
import { fixedClock } from '../../common/clock.js';
import { AuthMailer } from './auth-mailer.js';
import { requestLocale } from './auth.decorators.js';
import {
  deliverMail,
  QueueAuthMailer,
  type MailJob,
  type OutgoingMail,
} from './mail.queue.js';

const AN = 'an.nguyen@gmail.com';
const BINH = 'binh.tran@gmail.com'; // no account

function setup({ echo = null as AuthMailer | null } = {}) {
  const queue = { add: vi.fn(async () => undefined), close: vi.fn() };
  const accounts = {
    mailPrefs: vi.fn(async (email: string) =>
      email === AN ? { locale: 'en', timezone: 'Asia/Ho_Chi_Minh' } : undefined,
    ),
  };
  const clock = fixedClock(new Date('2026-10-18T14:47:00.000Z'));
  const mailer = new QueueAuthMailer(queue, accounts, clock, echo);
  const jobs = () =>
    queue.add.mock.calls.map((call) => (call as unknown[])[1] as MailJob);
  return { mailer, queue, jobs };
}

describe('QueueAuthMailer (spec 01 › Email)', () => {
  it('an email with an account gets its user_settings locale, not the request language', async () => {
    const { mailer, jobs } = setup();
    await mailer.sendSignInCode(AN, '482913', 'vi');
    expect(jobs()).toEqual([
      {
        to: AN,
        locale: 'en',
        timeZone: 'Asia/Ho_Chi_Minh',
        mail: { kind: 'sign_in_code', code: '482913' },
      },
    ]);
  });

  it('an email without an account follows Accept-Language, else vi', async () => {
    const { mailer, jobs } = setup();
    await mailer.sendSignInCode(BINH, '111111', 'en');
    await mailer.sendSignInCode(BINH, '222222');
    expect(jobs().map((j) => j.locale)).toEqual(['en', 'vi']);
  });

  it('stamps the time of a new-device sign-in and of a password change', async () => {
    const { mailer, jobs } = setup();
    await mailer.sendNewDeviceAlert(AN, {
      name: 'Pixel 7',
      platform: 'android',
    });
    await mailer.sendPasswordChanged(AN);
    expect(jobs().map((j) => j.mail)).toEqual([
      {
        kind: 'new_device',
        email: AN,
        device: { name: 'Pixel 7', platform: 'android' },
        at: '2026-10-18T14:47:00.000Z',
      },
      { kind: 'password_changed', email: AN, at: '2026-10-18T14:47:00.000Z' },
    ]);
  });

  it('SRS 5.7: three tries, 5 s then 10 s apart; a code never stays in Redis', async () => {
    const { mailer, queue } = setup();
    await mailer.sendPasswordResetCode(AN, '482913');
    expect(queue.add).toHaveBeenCalledWith(
      'password_reset_code',
      expect.anything(),
      expect.objectContaining({
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: true,
        removeOnFail: true,
      }),
    );
  });

  it('the server-removed email goes to the Owner in their locale', async () => {
    const { mailer, jobs } = setup();
    await mailer.sendServerRemoved(AN, {
      serverName: 'Soi kèo',
      reason: 'scam',
      message: null,
    });
    expect(jobs()[0]).toMatchObject({
      to: AN,
      locale: 'en',
      mail: { kind: 'server_removed', serverName: 'Soi kèo', reason: 'scam' },
    });
  });

  it('dev: the echo mailer still prints what is sent', async () => {
    const echo = {
      sendSignInCode: vi.fn(async () => undefined),
    } as unknown as AuthMailer;
    const { mailer } = setup({ echo });
    await mailer.sendSignInCode(BINH, '482913', 'en');
    expect(echo.sendSignInCode).toHaveBeenCalledWith(BINH, '482913', 'en');
  });
});

describe('deliverMail (the worker, fake transport)', () => {
  const send = (job: MailJob) => {
    const sent: OutgoingMail[] = [];
    return deliverMail(
      job,
      { send: async (m) => void sent.push(m) },
      'NezFocus <no-reply@nezfocus.app>',
    ).then(() => sent);
  };

  it('sends one plain-text email to the right person, in the right language, with the code and no link', async () => {
    const sent = await send({
      to: BINH,
      locale: 'en',
      timeZone: 'Asia/Ho_Chi_Minh',
      mail: { kind: 'sign_in_code', code: '482913' },
    });
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({
      from: 'NezFocus <no-reply@nezfocus.app>',
      to: BINH,
      subject: '482913 is your NezFocus code',
    });
    expect(sent[0].text).toContain('482913');
    expect(sent[0].text).not.toMatch(/:\/\/|www\./);
    expect(sent[0]).not.toHaveProperty('html');
  });

  it('a transport error fails the job so BullMQ tries again', async () => {
    await expect(
      deliverMail(
        {
          to: AN,
          locale: 'vi',
          timeZone: 'Asia/Ho_Chi_Minh',
          mail: { kind: 'sign_in_code', code: '1' },
        },
        {
          send: async () => {
            throw new Error('421 try later');
          },
        },
        'x@y.z',
      ),
    ).rejects.toThrow('421 try later');
  });
});

describe('requestLocale (SRS 5.2 Accept-Language)', () => {
  it.each([
    ['en', 'en'],
    ['en-US,en;q=0.9', 'en'],
    ['vi', 'vi'],
    ['fr', undefined],
    ['', undefined],
    [undefined, undefined],
  ])('%s → %s', (header, locale) => {
    expect(requestLocale(header)).toBe(locale);
  });
});

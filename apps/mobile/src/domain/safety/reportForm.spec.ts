import { CreateReportRequest, type ReportReason } from '@nezfocus/shared';
import { describe, expect, it } from 'vitest';
import {
  initialReportForm,
  reportCopy,
  reportEntry,
  reportErrorOf,
  reportForm,
  reportFormView,
  reportReasons,
  reportRequest,
  reportServerOf,
  sentAction,
  type ReportFormEvent,
  type ReportTarget,
} from './reportForm';

const run = (...events: ReportFormEvent[]) =>
  events.reduce(reportForm, initialReportForm);

describe('reportFormView · validation (S-MOD-02 `missing-reason`)', () => {
  it('choose-reason: no message, "Gửi báo cáo" enabled (C-02: the button always presses)', () => {
    const v = reportFormView(initialReportForm);
    expect(v.message).toBeNull();
    expect(v.button).toEqual({
      label: 'send',
      action: 'submit',
      disabled: false,
      loading: false,
    });
  });
  it('send with no reason → "Chọn một lý do…", nothing sent', () => {
    const s = run({ type: 'submit' });
    expect(s.status).toBe('editing');
    expect(reportFormView(s).message).toEqual({
      tone: 'error',
      key: 'missingReason',
    });
  });
  it('picking a reason clears the message', () => {
    const s = run({ type: 'submit' }, { type: 'pick', reason: 'cheating' });
    expect(reportFormView(s).message).toBeNull();
  });
  it('"Khác": the field turns required; sent empty → field error, nothing sent', () => {
    const picked = run({ type: 'pick', reason: 'other' });
    expect(reportFormView(picked).descriptionRequired).toBe(true);
    expect(reportFormView(picked).descriptionError).toBe(false);
    const s = reportForm(picked, { type: 'type', text: '   ' });
    const sent = reportForm(s, { type: 'submit' });
    expect(sent.status).toBe('editing');
    expect(reportFormView(sent).descriptionError).toBe(true);
    expect(reportFormView(sent).message).toBeNull();
  });
  it('"Khác" with a description → sending', () => {
    const s = run(
      { type: 'pick', reason: 'other' },
      { type: 'type', text: 'Tài khoản này nhắn bán đề trong nhiều kênh' },
      { type: 'submit' },
    );
    expect(s.status).toBe('sending');
  });
  it('another reason: the description stays optional', () => {
    const s = run({ type: 'pick', reason: 'cheating' }, { type: 'submit' });
    expect(reportFormView(s).descriptionRequired).toBe(false);
    expect(s.status).toBe('sending');
  });
  it('the description stops at 500 (counter "500/500", no error)', () => {
    const s = run({ type: 'type', text: 'a'.repeat(501) });
    expect(s.description).toHaveLength(500);
  });
});

describe('reportFormView · sending and answers', () => {
  const sending = run({ type: 'pick', reason: 'cheating' }, { type: 'submit' });

  it('sending: button loading, choices and text locked (chốt 28/11/2026)', () => {
    expect(reportFormView(sending).button.loading).toBe(true);
    expect(reportFormView(sending).locked).toBe(true);
    const tried = run(
      { type: 'pick', reason: 'cheating' },
      { type: 'submit' },
      { type: 'pick', reason: 'scam' },
      { type: 'type', text: 'x' },
    );
    expect(tried.reason).toBe('cheating');
    expect(tried.description).toBe('');
  });
  it('a second press while sending sends nothing more', () => {
    expect(reportForm(sending, { type: 'submit' })).toBe(sending);
  });
  it('204 → sent', () => {
    expect(reportForm(sending, { type: 'sent' }).status).toBe('sent');
  });
  it('error: "Chưa gửi được báo cáo…" + "Thử lại", which sends again', () => {
    const failed = reportForm(sending, { type: 'failed', error: 'failed' });
    expect(reportFormView(failed).message).toEqual({
      tone: 'error',
      key: 'failed',
    });
    expect(reportFormView(failed).button).toMatchObject({
      label: 'retry',
      action: 'submit',
      disabled: false,
    });
    expect(reportFormView(failed).locked).toBe(false);
    expect(reportForm(failed, { type: 'submit' }).status).toBe('sending');
  });
  it('AC2 rate-limited: neutral message, button disabled, no further send', () => {
    const limited = reportForm(sending, {
      type: 'failed',
      error: 'rateLimited',
    });
    expect(reportFormView(limited).message).toEqual({
      tone: 'info',
      key: 'rateLimited',
    });
    expect(reportFormView(limited).button).toMatchObject({
      label: 'send',
      disabled: true,
    });
    expect(reportForm(limited, { type: 'submit' })).toBe(limited);
  });
  it('40401: "Tin nhắn này không còn tồn tại", main button "Đóng" closes', () => {
    const gone = reportForm(sending, { type: 'failed', error: 'gone' });
    expect(reportFormView(gone).message).toEqual({
      tone: 'error',
      key: 'gone',
    });
    expect(reportFormView(gone).button).toMatchObject({
      label: 'close',
      action: 'close',
      disabled: false,
    });
  });
});

describe('reportErrorOf (S-MOD-02 `error`, `rate-limited`, edge 40401)', () => {
  it('40029 → rateLimited', () => {
    expect(reportErrorOf({ code: 40029, retry_after: 3600 }, 'message')).toBe(
      'rateLimited',
    );
  });
  it('no answer (offline, timeout) → failed, never the outbox', () => {
    expect(
      reportErrorOf(new TypeError('Network request failed'), 'message'),
    ).toBe('failed');
  });
  it('40401 on a message → gone', () => {
    expect(reportErrorOf({ code: 40401 }, 'message')).toBe('gone');
  });
  it('40401 on a profile or a server, and any other answer → failed', () => {
    expect(reportErrorOf({ code: 40401 }, 'user')).toBe('failed');
    expect(reportErrorOf({ code: 40401 }, 'server')).toBe('failed');
    expect(reportErrorOf({ code: 50000 }, 'message')).toBe('failed');
  });
});

// 10 S-MOD-02 › Dữ liệu mẫu.
const khanh = { id: '7', name: 'Khánh', avatar: null };
const message: ReportTarget = {
  type: 'message',
  serverId: '100',
  channelId: '300',
  messageId: '900',
  author: khanh,
  time: '20:05',
  content: 'Bán đề thi giữa kỳ có đáp án 50k, ai cần inbox mình',
};
const profile: ReportTarget = {
  type: 'user',
  serverId: '100',
  user: {
    ...khanh,
    username: 'khanh.le',
    bio: 'Bán tài liệu ôn thi giá rẻ · inbox mình',
  },
};
const server: ReportTarget = {
  type: 'server',
  server: {
    id: '120',
    name: 'CLB Guitar PTIT',
    icon_url: null,
    member_count: 36,
    template: 'general',
  },
};

describe('reportCopy (S-MOD-02 › Nội dung chữ)', () => {
  it('message: "Báo cáo tin nhắn", privacy names the author, no hint', () => {
    expect(reportCopy(message)).toEqual({
      title: { key: 'titleMessage', name: 'Khánh' },
      privacy: { key: 'privacyPerson', name: 'Khánh' },
      hint: null,
    });
  });
  it('profile: "Báo cáo hồ sơ của Khánh" + the hint line', () => {
    expect(reportCopy(profile)).toEqual({
      title: { key: 'titleUser', name: 'Khánh' },
      privacy: { key: 'privacyPerson', name: 'Khánh' },
      hint: { key: 'userHint', name: 'Khánh' },
    });
  });
  it('server: "Báo cáo server", the server privacy sentence', () => {
    expect(reportCopy(server)).toEqual({
      title: { key: 'titleServer', name: 'CLB Guitar PTIT' },
      privacy: { key: 'privacyServer', name: 'CLB Guitar PTIT' },
      hint: null,
    });
  });
});

describe('reportRequest (POST /reports, CreateReportRequest)', () => {
  const picked = (reason: ReportReason, text = '') =>
    run({ type: 'pick', reason }, { type: 'type', text });

  it('message: channel and message ids, reason; an empty description is null', () => {
    const body = reportRequest(message, picked('cheating', '  '));
    expect(body).toEqual({
      target_type: 'message',
      channel_id: '300',
      message_id: '900',
      reason: 'cheating',
      description: null,
    });
    expect(CreateReportRequest.safeParse(body).success).toBe(true);
  });
  it('profile: the server it was opened in; outside a server none (admin queue)', () => {
    expect(reportRequest(profile, picked('spam'))).toMatchObject({
      target_type: 'user',
      user_id: '7',
      server_id: '100',
      reason: 'spam',
    });
    expect(
      reportRequest({ ...profile, serverId: null }, picked('spam')),
    ).toMatchObject({ server_id: null });
  });
  it('server: its id, the description trimmed', () => {
    const body = reportRequest(server, picked('other', ' Toàn link cá cược '));
    expect(body).toEqual({
      target_type: 'server',
      server_id: '120',
      reason: 'other',
      description: 'Toàn link cá cược',
    });
    expect(CreateReportRequest.safeParse(body).success).toBe(true);
  });
});

describe('sentAction (S-MOD-02 `sent`, `sent-server`)', () => {
  it('message / profile: "Chặn {tên}" for the author / that person', () => {
    expect(sentAction(message, false)).toEqual({
      kind: 'block',
      user: { id: '7', name: 'Khánh' },
    });
    expect(sentAction(profile, false)).toEqual({
      kind: 'block',
      user: { id: '7', name: 'Khánh' },
    });
  });
  it('already blocked: no "Chặn", only "Xong" (chốt 28/11/2026)', () => {
    expect(sentAction(message, true)).toBeNull();
    expect(sentAction(profile, true)).toBeNull();
  });
  it('server: "Rời server"', () => {
    expect(sentAction(server, false)).toEqual({
      kind: 'leave',
      serverId: '120',
    });
  });
});

describe('reportEntry ("Báo cáo hồ sơ" S-HOME-10, "Báo cáo server" S-HOME-09)', () => {
  it("never for oneself, a deleted account or one's own server", () => {
    expect(
      reportEntry({ type: 'user', self: true, deleted: false }, true),
    ).toBeNull();
    expect(
      reportEntry({ type: 'user', self: false, deleted: true }, true),
    ).toBeNull();
    expect(reportEntry({ type: 'server', owner: true }, true)).toBeNull();
  });
  it('online: enabled; offline: disabled with "Cần kết nối mạng" (chốt 28/11/2026)', () => {
    expect(
      reportEntry({ type: 'user', self: false, deleted: false }, true),
    ).toEqual({
      disabled: false,
    });
    expect(reportEntry({ type: 'server', owner: false }, false)).toEqual({
      disabled: true,
    });
  });
});

describe('reportServerOf (edge: kicked / banned while the sheet is open, CR-17 #14)', () => {
  it('the server of a message, a profile opened in it, or the reported server', () => {
    expect(reportServerOf(message)).toBe('100');
    expect(reportServerOf(profile)).toBe('100');
    expect(reportServerOf(server)).toBe('120');
  });
  it('a DM message or a profile opened outside a server: none', () => {
    expect(reportServerOf({ ...message, serverId: null })).toBeNull();
    expect(reportServerOf({ ...profile, serverId: null })).toBeNull();
  });
});

describe('reportReasons (REQ-SAFE-01, 10 S-MOD-02 › Nội dung chữ)', () => {
  it('a message and a server: the 6 reasons, in form order', () => {
    const six = [
      'spam',
      'cheating',
      'harassment',
      'sensitive',
      'scam',
      'other',
    ];
    expect(reportReasons('message')).toEqual(six);
    expect(reportReasons('server')).toEqual(six);
  });
  it('a profile: the 4 profile reasons', () => {
    expect(reportReasons('user')).toEqual([
      'offensive_profile',
      'impersonation',
      'spam',
      'other',
    ]);
  });
});

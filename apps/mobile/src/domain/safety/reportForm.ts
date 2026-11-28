import {
  ErrorCode,
  MessageReportReason,
  ProfileReportReason,
  REPORT_DESCRIPTION_MAX,
  type AvatarUrls,
  type CreateReportRequest,
  type ReportReason,
  type ReportTargetType,
  type ServerSummary,
} from '@nezfocus/shared';
import { asApiError } from '../auth/authFlow';

type Person = { id: string; name: string; avatar: AvatarUrls | null };

// 10 S-MOD-02: what the sheet reports, with what its quote block shows (opens at once from
// data already on screen, no `loading`).
export type ReportTarget =
  | {
      type: 'message';
      serverId: string | null; // null in a DM
      channelId: string;
      messageId: string;
      author: Person;
      time: string; // "20:05", as the chat shows it
      content: string;
    }
  | {
      type: 'user';
      // The server the profile was opened in; null (DM, Bạn bè, hộp thư) → admin queue only.
      serverId: string | null;
      user: Person & { username: string | null; bio: string | null };
    }
  | {
      type: 'server';
      server: Pick<
        ServerSummary,
        'id' | 'name' | 'icon_url' | 'member_count' | 'template'
      >;
    };

// 10 S-MOD-02 edge (CR-17 #14): leaving this server closes the sheet.
export const reportServerOf = (target: ReportTarget): string | null =>
  target.type === 'server' ? target.server.id : target.serverId;

type Copy<K extends string> = { key: K; name: string };

export function reportCopy(target: ReportTarget): {
  title: Copy<'titleMessage' | 'titleUser' | 'titleServer'>;
  privacy: Copy<'privacyPerson' | 'privacyServer'>; // CR-18 #9
  hint: Copy<'userHint'> | null; // only a profile (CR-18 #2)
} {
  switch (target.type) {
    case 'message': {
      const name = target.author.name;
      return {
        title: { key: 'titleMessage', name },
        privacy: { key: 'privacyPerson', name },
        hint: null,
      };
    }
    case 'user': {
      const name = target.user.name;
      return {
        title: { key: 'titleUser', name },
        privacy: { key: 'privacyPerson', name },
        hint: { key: 'userHint', name },
      };
    }
    case 'server': {
      const name = target.server.name;
      return {
        title: { key: 'titleServer', name },
        privacy: { key: 'privacyServer', name },
        hint: null,
      };
    }
  }
}

export function reportRequest(
  target: ReportTarget,
  form: Pick<ReportFormState, 'reason' | 'description'>,
): CreateReportRequest {
  // The form offers only reportReasons(target.type), and submit needs one picked.
  const reason = form.reason as never;
  const description = form.description.trim() || null;
  switch (target.type) {
    case 'message':
      return {
        target_type: 'message',
        channel_id: target.channelId,
        message_id: target.messageId,
        reason,
        description,
      };
    case 'user':
      return {
        target_type: 'user',
        user_id: target.user.id,
        server_id: target.serverId,
        reason,
        description,
      };
    case 'server':
      return {
        target_type: 'server',
        server_id: target.server.id,
        reason,
        description,
      };
  }
}

// `sent`: self-protection, never who reviews or what happens to the other person.
export function sentAction(
  target: ReportTarget,
  blocked: boolean,
):
  | { kind: 'block'; user: { id: string; name: string } }
  | { kind: 'leave'; serverId: string }
  | null {
  if (target.type === 'server')
    return { kind: 'leave', serverId: target.server.id };
  // Chốt 28/11/2026: someone already blocked has no "Chặn {tên}".
  if (blocked) return null;
  const { id, name } = target.type === 'message' ? target.author : target.user;
  return { kind: 'block', user: { id, name } };
}

export type ReportSubject =
  | { type: 'user'; self: boolean; deleted: boolean }
  | { type: 'server'; owner: boolean };

// The "Báo cáo hồ sơ" / "Báo cáo server" rows (the message row: messageSheet). Chốt
// 28/11/2026: none for oneself or one's own server (API 40001); offline shown disabled.
export function reportEntry(
  subject: ReportSubject,
  online: boolean,
): { disabled: boolean } | null {
  const allowed =
    subject.type === 'user'
      ? !subject.self && !subject.deleted
      : !subject.owner;
  return allowed ? { disabled: !online } : null;
}

// REQ-SAFE-01 (CR-18 #1, #2): messages (DM too) and servers share one list.
export const reportReasons = (type: ReportTargetType): ReportReason[] =>
  type === 'user' ? ProfileReportReason.options : MessageReportReason.options;

export type ReportError = 'failed' | 'rateLimited' | 'gone';

export type ReportFormState = {
  reason: ReportReason | null;
  description: string;
  status: 'editing' | 'sending' | 'sent' | ReportError;
  attempted: boolean; // "Gửi báo cáo" pressed once: the missing parts show
};

export type ReportFormEvent =
  | { type: 'pick'; reason: ReportReason }
  | { type: 'type'; text: string }
  | { type: 'submit' }
  | { type: 'sent' }
  | { type: 'failed'; error: ReportError };

export const initialReportForm: ReportFormState = {
  reason: null,
  description: '',
  status: 'editing',
  attempted: false,
};

const descriptionMissing = (s: ReportFormState) =>
  s.reason === 'other' && !s.description.trim();

export function reportForm(
  s: ReportFormState,
  e: ReportFormEvent,
): ReportFormState {
  // Chốt 28/11/2026: `sending` locks the reasons and the field, without a new look.
  if (s.status === 'sending' && e.type !== 'sent' && e.type !== 'failed')
    return s;
  switch (e.type) {
    case 'pick':
      return { ...s, reason: e.reason };
    case 'type':
      // S-MOD-02 edge: at 500 the counter reads "500/500" and typing stops, no error.
      return { ...s, description: e.text.slice(0, REPORT_DESCRIPTION_MAX) };
    case 'submit': {
      // REQ-SAFE-01 AC2: no 21st report today; 40401 leaves only "Đóng".
      if (s.status === 'rateLimited' || s.status === 'gone') return s;
      const valid = s.reason !== null && !descriptionMissing(s);
      return { ...s, attempted: true, status: valid ? 'sending' : s.status };
    }
    case 'sent':
      return { ...s, status: 'sent' };
    case 'failed':
      return { ...s, status: e.error };
  }
}

export type ReportMessageKey = 'missingReason' | ReportError;

export type ReportFormView = {
  descriptionRequired: boolean; // "Mô tả (bắt buộc)"
  descriptionError: boolean; // "Mô tả điều đang xảy ra"
  locked: boolean;
  // FormMessage above the button (C-02): error, or neutral for `rate-limited`.
  message: { tone: 'error' | 'info'; key: ReportMessageKey } | null;
  button: {
    label: 'send' | 'retry' | 'close';
    action: 'submit' | 'close';
    disabled: boolean;
    loading: boolean;
  };
};

export function reportFormView(s: ReportFormState): ReportFormView {
  const message: ReportFormView['message'] =
    s.status === 'failed' || s.status === 'gone'
      ? { tone: 'error', key: s.status }
      : s.status === 'rateLimited'
        ? { tone: 'info', key: 'rateLimited' }
        : s.attempted && s.reason === null
          ? { tone: 'error', key: 'missingReason' }
          : null;
  return {
    descriptionRequired: s.reason === 'other',
    descriptionError: s.attempted && descriptionMissing(s),
    locked: s.status === 'sending',
    message,
    button: {
      label:
        s.status === 'failed'
          ? 'retry'
          : s.status === 'gone'
            ? 'close'
            : 'send',
      action: s.status === 'gone' ? 'close' : 'submit',
      disabled: s.status === 'rateLimited',
      loading: s.status === 'sending',
    },
  };
}

// Sheet-local, like addFriendError. Offline sends land here too: a report never queues.
export function reportErrorOf(
  err: unknown,
  type: ReportTargetType,
): ReportError {
  const api = asApiError(err);
  if (api?.code === ErrorCode.RateLimited) return 'rateLimited';
  // 10 S-MOD-02 edge: the message went away while the sheet was open (SAFE-01 AC3).
  if (api?.code === ErrorCode.NotFound && type === 'message') return 'gone';
  return 'failed';
}

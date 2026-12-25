import type { Locale, TaskReminderWindow } from '@nezfocus/shared';

// Characters of the message a push shows: Android shows a few lines, and 300 accented
// characters stay far under the 4KB of SRS 5.6.
export const BODY_MAX = 300;

export type PushNames = {
  users: ReadonlyMap<string, string>;
  roles: ReadonlyMap<string, string>;
  channels: ReadonlyMap<string, string>;
};

export type PushSubject =
  | {
      type: 'mention';
      actor: string;
      channel: string;
      via: 'user' | 'everyone' | 'here' | 'role';
      role?: string;
      body: string;
    }
  | { type: 'reply'; actor: string; channel: string; body: string }
  | { type: 'dm'; actor: string; body: string }
  | {
      type: 'friend_request';
      actor: string;
      username: string;
      note: string | null;
    }
  // auto: the former Owner was locked for good (REQ-SAFE-02 AC3); not named.
  | { type: 'owner_transferred'; actor: string; server: string; auto?: boolean }
  // REQ-STUDY-06 AC15; due: dueText of the deadline when assigned, null = none.
  | { type: 'task_assigned'; actor: string; task: string; due: string | null }
  // REQ-STUDY-06 nhắc hạn; unassigned: to the creator, nobody left on it.
  | {
      type: 'deadline';
      window: TaskReminderWindow;
      task: string;
      due: string;
      unassigned: boolean;
    }
  | { type: 'call'; actor: string; video: boolean; room?: string }
  | { type: 'call_cancel' };

// SRS 5.6 (CR-28 #36): the inbox wording of spec 06; names are data, never translated.
const TEXT = {
  vi: {
    mentionYou: (a: string, c: string) => `${a} nhắc tới bạn ở #${c}`,
    mentionOf: (a: string, who: string, c: string) =>
      `${a} nhắc tới @${who} ở #${c}`,
    reply: (a: string, c: string) => `${a} trả lời bạn ở #${c}`,
    friendRequest: (a: string) => `${a} muốn kết bạn`,
    ownerTransferred: (a: string, s: string) =>
      `${a} đã chuyển quyền chủ server ${s} cho bạn`,
    ownerAuto: (s: string) => `Bạn đã trở thành chủ server ${s}`,
    image: 'Đã gửi ảnh',
    unknown: 'Không rõ',
    // S-CALL-02 `notification`: "Chi · Cuộc gọi thoại đến" · "Nghe máy sẽ rời {phòng}".
    call: (a: string, video: boolean) =>
      `${a} · Cuộc gọi ${video ? 'video' : 'thoại'} đến`,
    leaveRoom: (r: string) => `Nghe máy sẽ rời ${r}`,
    taskAssigned: (a: string, task: string) => `${a} giao cho bạn: ${task}`,
    due: (d: string) => `Hạn ${d}`,
    noDue: 'Không hạn',
    left: (w: TaskReminderWindow, task: string) =>
      `Còn ${w === '24h' ? 24 : 2} giờ tới hạn: ${task}`,
    nobody: 'Chưa có ai làm',
  },
  en: {
    mentionYou: (a: string, c: string) => `${a} mentioned you in #${c}`,
    mentionOf: (a: string, who: string, c: string) =>
      `${a} mentioned @${who} in #${c}`,
    reply: (a: string, c: string) => `${a} replied to you in #${c}`,
    friendRequest: (a: string) => `${a} wants to be friends`,
    ownerTransferred: (a: string, s: string) =>
      `${a} made you the Owner of ${s}`,
    ownerAuto: (s: string) => `You are now the Owner of ${s}`,
    image: 'Sent an image',
    unknown: 'Unknown',
    call: (a: string, video: boolean) =>
      `${a} · Incoming ${video ? 'video' : 'voice'} call`,
    leaveRoom: (r: string) => `Answering will leave ${r}`,
    taskAssigned: (a: string, task: string) => `${a} assigned you: ${task}`,
    due: (d: string) => `Due ${d}`,
    noDue: 'No deadline',
    left: (w: TaskReminderWindow, task: string) =>
      `${w === '24h' ? 24 : 2} hours left: ${task}`,
    nobody: 'Nobody is on it',
  },
} as const;

export function pushText(subject: PushSubject, locale: Locale) {
  const t = TEXT[locale];
  switch (subject.type) {
    case 'mention': {
      const { actor, channel, via } = subject;
      const title =
        via === 'user'
          ? t.mentionYou(actor, channel)
          : t.mentionOf(
              actor,
              via === 'role' ? (subject.role ?? t.unknown) : via,
              channel,
            );
      return { title, body: subject.body };
    }
    case 'reply':
      return {
        title: t.reply(subject.actor, subject.channel),
        body: subject.body,
      };
    case 'dm':
      return { title: subject.actor, body: subject.body };
    case 'friend_request':
      return {
        title: t.friendRequest(subject.actor),
        body: subject.note ?? subject.username,
      };
    // Spec 06 `owner_transferred`: the item's sentence; its source line is the server.
    case 'owner_transferred':
      return {
        title: subject.auto
          ? t.ownerAuto(subject.server)
          : t.ownerTransferred(subject.actor, subject.server),
        body: subject.server,
      };
    case 'call':
      return {
        title: t.call(subject.actor, subject.video),
        body: subject.room ? t.leaveRoom(subject.room) : '',
      };
    case 'task_assigned':
      return {
        title: t.taskAssigned(subject.actor, subject.task),
        body: subject.due === null ? t.noDue : t.due(subject.due),
      };
    case 'deadline': {
      const due = t.due(subject.due);
      return {
        title: t.left(subject.window, subject.task),
        body: subject.unassigned ? `${t.nobody} · ${due}` : due,
      };
    }
    case 'call_cancel': // data only: stops the ringing, never shown
      return { title: '', body: '' };
  }
}

// Spec 06 / REQ-NOTIF-05: an absolute deadline "18/10 · 21:00", the year only when it is
// not this year ("05/01/2027 · 09:00"), in the recipient's time zone.
export function dueText(iso: string, now: Date, timeZone: string) {
  const parts = (d: Date) =>
    Object.fromEntries(
      new Intl.DateTimeFormat('en-GB', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      })
        .formatToParts(d)
        .map((p) => [p.type, p.value]),
    );
  const at = parts(new Date(iso));
  const year = at.year === parts(now).year ? '' : `/${at.year}`;
  return `${at.day}/${at.month}${year} · ${at.hour}:${at.minute}`;
}

const TOKEN = /<@(\d{1,20})>|<@&(\d{1,20})>|<#(\d{1,20})>/g;

// Mentions written as "@Tên" / "#kênh", cut to BODY_MAX; the inbox preview is the same text.
export function mentionText(content: string, names: PushNames, locale: Locale) {
  const unknown = TEXT[locale].unknown;
  const text = content
    .replace(TOKEN, (_, user?: string, role?: string, channel?: string) => {
      if (user) return `@${names.users.get(user) ?? unknown}`;
      if (role) return `@${names.roles.get(role) ?? unknown}`;
      return `#${names.channels.get(channel ?? '') ?? unknown}`;
    })
    .trim();
  const chars = [...text]; // code points: an emoji is never cut in half
  return chars.length <= BODY_MAX
    ? text
    : chars.slice(0, BODY_MAX - 1).join('') + '…';
}

export function messageBody(
  content: string,
  images: number,
  names: PushNames,
  locale: Locale,
) {
  const text = mentionText(content, names, locale);
  return text || (images ? TEXT[locale].image : '');
}

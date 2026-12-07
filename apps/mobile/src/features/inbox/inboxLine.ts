import type {
  InboxItem,
  MessageAuthor,
  NotificationData,
} from '@nezfocus/shared';
import type { TFunction } from 'i18next';
import { absoluteDate, sentAt } from '../../domain/inbox/inboxRows';

// C-31 › Hình bên trái: a person + the type's small icon, or a system square.
export type TypeIcon =
  | 'at-sign'
  | 'reply'
  | 'user-plus'
  | 'user-check'
  | 'phone-missed'
  | 'list-checks'
  | 'alarm-clock'
  | 'user-x'
  | 'crown'
  | 'shield-alert'
  | 'flag';

export type InboxVisual =
  | { kind: 'person'; person: MessageAuthor | null; icon: TypeIcon }
  | { kind: 'system'; icon: TypeIcon };

export type InboxLine = {
  title: string;
  body: string | null;
  source: string | null;
  visual: InboxVisual;
};

export const personName = (t: TFunction, p: MessageAuthor | null) =>
  p?.display_name ?? p?.username ?? t('inbox.deletedAccount');

// "#hoi-dap · Ôn thi Giải tích 2", "🔊 Phòng học · …", "Tin nhắn riêng", or the server.
function sourceOf(t: TFunction, item: InboxItem) {
  const server = item.server?.name ?? '';
  const channel = item.channel;
  if (channel?.type === 'dm') return t('inbox.sourceDm');
  if (channel?.name)
    return t(
      channel.type === 'voice' ? 'inbox.sourceRoom' : 'inbox.sourceChannel',
      {
        channel: channel.name,
        server,
      },
    );
  return item.server ? server : null;
}

const lines = (...parts: (string | null | undefined)[]) =>
  parts.filter((p): p is string => !!p).join('\n') || null;

// Spec 06 › Nội dung chữ, one sentence per type; names are data, never translated.
export function inboxLine(
  t: TFunction,
  item: InboxItem,
  now: Date,
  timeZone: string,
  count = 1,
): InboxLine {
  const name = personName(t, item.actor);
  const server = item.server?.name ?? '';
  const source = sourceOf(t, item);
  const person = (icon: TypeIcon): InboxVisual => ({
    kind: 'person',
    person: item.actor,
    icon,
  });
  const system = (icon: TypeIcon): InboxVisual => ({ kind: 'system', icon });
  const date = (iso: string) => absoluteDate(iso, now, timeZone);
  const reason = (code: string) =>
    t('inbox.reason', {
      reason: t(`reportForm.reasons.${code}`, { defaultValue: code }),
    });

  switch (item.type) {
    case 'mention': {
      const via = item.data.via;
      const target =
        via === 'everyone'
          ? '@everyone'
          : via === 'here'
            ? '@here'
            : via === 'role'
              ? `@${item.role_name ?? ''}`
              : null;
      return {
        title: target
          ? t('inbox.mentionAt', { name, target })
          : t('inbox.mention', { name }),
        body: previewOf(t, item),
        source,
        visual: person('at-sign'),
      };
    }
    case 'reply':
      return {
        title: t('inbox.reply', { name }),
        body: previewOf(t, item),
        source,
        visual: person('reply'),
      };
    case 'friend_request': {
      const username = item.actor?.username ?? null;
      return item.friend?.state === 'accepted'
        ? {
            title: t('inbox.friendNow', { name }),
            body: null,
            source: username,
            visual: person('user-plus'),
          }
        : {
            title: t('inbox.friendRequest', { name }),
            body: item.friend?.message ?? null,
            source: username,
            visual: person('user-plus'),
          };
    }
    case 'friend_accepted':
      return {
        title: t('inbox.friendAccepted', { name }),
        body: null,
        source: item.actor?.username ?? null,
        visual: person('user-check'),
      };
    case 'task_assigned':
      return {
        title: t('inbox.taskAssigned', { name, task: item.data.title }),
        body: item.data.due_at
          ? t('inbox.due', { date: date(item.data.due_at) })
          : t('inbox.noDue'),
        source,
        visual: person('list-checks'),
      };
    case 'task_reminder':
      return {
        title: t(
          item.data.window === '24h' ? 'inbox.reminder24h' : 'inbox.reminder2h',
          {
            task: item.data.title,
          },
        ),
        body: t(
          item.data.unassigned ? 'inbox.reminderUnassigned' : 'inbox.due',
          {
            date: date(item.data.due_at),
          },
        ),
        source,
        visual: system('alarm-clock'),
      };
    case 'task_unassigned':
      return {
        title: t('inbox.taskUnassigned', { task: item.data.title }),
        body:
          item.data.reason === 'left_server'
            ? t('inbox.leftServer', { name, server })
            : t('inbox.withdrew', { name }),
        source,
        visual: system('user-x'),
      };
    case 'missed_call':
      return {
        title:
          count > 1
            ? t('inbox.missedCalls', { name, count })
            : t('inbox.missedCall', { name }),
        body: null,
        source: t(item.data.has_video ? 'inbox.videoCall' : 'inbox.voiceCall'),
        visual: person('phone-missed'),
      };
    case 'owner_transferred':
      return {
        title: item.data.auto
          ? t('inbox.ownerAuto', { server })
          : t('inbox.ownerTransferred', { name, server }),
        body: null,
        source: server,
        visual: system('crown'),
      };
    case 'moderation':
      return moderationLine(
        t,
        item.data,
        item.created_at,
        server,
        now,
        timeZone,
      );
    case 'report_reviewed': {
      const { target_type } = item.data;
      return {
        title:
          target_type === 'server'
            ? t('inbox.reviewedServer', { server })
            : t(
                target_type === 'message'
                  ? 'inbox.reviewedMessage'
                  : 'inbox.reviewedProfile',
                { name },
              ),
        body: null,
        source: target_type === 'server' ? null : source,
        visual: system('flag'),
      };
    }
    case 'reports_pending':
      return {
        title: t('inbox.reportsPending', { server }),
        body: null,
        source: server,
        visual: system('flag'),
      };
    case 'profile_reset':
      return {
        title: t('inbox.profileReset'),
        body: lines(reason(item.data.reason), item.data.message),
        source: null,
        visual: system('shield-alert'),
      };
    case 'server_removed':
      return {
        title: t('inbox.serverRemoved', {
          server: item.server?.name ?? item.data.server_name,
        }),
        body: lines(reason(item.data.reason), item.data.message),
        source: null,
        visual: system('shield-alert'),
      };
  }
}

function previewOf(t: TFunction, item: InboxItem) {
  const p = item.preview;
  if (!p) return null;
  return p.text || (p.images ? t('inbox.image') : null);
}

// Spec 06 `moderation` (CR-17): "đến {HH:mm}", or "đến {dd/MM} · {HH:mm}" on another day.
function moderationLine(
  t: TFunction,
  data: NotificationData<'moderation'>,
  createdAt: string,
  server: string,
  now: Date,
  timeZone: string,
): InboxLine {
  const visual: InboxVisual = { kind: 'system', icon: 'shield-alert' };
  const why = data.reason ? t('inbox.reason', { reason: data.reason }) : null;
  if (data.action === 'kick')
    return {
      title: t('inbox.kicked', { server }),
      body: lines(why, t('inbox.kickedBack')),
      source: null,
      visual,
    };
  if (data.action === 'ban')
    return {
      title: t('inbox.banned', { server }),
      body: why,
      source: null,
      visual,
    };
  const until = data.timeout_until ?? createdAt;
  const sameDay =
    absoluteDate(until, now, timeZone).split(' · ')[0] ===
    absoluteDate(createdAt, now, timeZone).split(' · ')[0];
  return {
    title: t('inbox.timedOut', {
      server,
      until: sameDay
        ? sentAt(until, new Date(until), timeZone)
        : absoluteDate(until, now, timeZone),
    }),
    body: data.action === 'timeout_changed' ? t('inbox.timeoutChanged') : why,
    source: server,
    visual,
  };
}

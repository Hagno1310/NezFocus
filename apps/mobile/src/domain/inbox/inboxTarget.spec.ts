import type { InboxItem } from '@nezfocus/shared';
import { describe, expect, it } from 'vitest';
import { inboxTarget } from './inboxTarget';

const base = {
  id: '9',
  task_id: null,
  read: false,
  created_at: '2026-10-18T13:00:00.000Z',
  actor: null,
  server: null,
  channel: null,
  role_name: null,
  preview: null,
  friend: null,
};
const of = (x: Partial<InboxItem> & Pick<InboxItem, 'type' | 'data'>) =>
  ({ ...base, ...x }) as InboxItem;
const msg = {
  actor_id: '2',
  server_id: '10',
  channel_id: '20',
  message_id: '30',
};

describe('inboxTarget (spec 06 › S-NOTI-01 Đi tới, REQ-NOTIF-05 AC2)', () => {
  it('mention / reply → the message in its channel', () => {
    const link = {
      kind: 'channel',
      serverId: '10',
      channelId: '20',
      messageId: '30',
    };
    expect(
      inboxTarget(of({ type: 'mention', data: { ...msg, via: 'user' } })),
    ).toEqual({
      kind: 'message',
      link,
    });
    expect(inboxTarget(of({ type: 'reply', data: msg }))).toEqual({
      kind: 'message',
      link,
    });
  });

  it('task_* → S-TASK-02 of the task', () => {
    const task = of({
      type: 'task_unassigned',
      task_id: '77',
      data: { title: 'x', reason: 'withdrew', actor_id: '2' },
    } as Partial<InboxItem> & Pick<InboxItem, 'type' | 'data'>);
    expect(inboxTarget(task)).toEqual({ kind: 'task', taskId: '77' });
  });

  it('missed_call → the DM with the caller', () => {
    expect(
      inboxTarget(
        of({
          type: 'missed_call',
          data: {
            actor_id: '2',
            channel_id: '40',
            call_id: '1',
            has_video: false,
          },
        }),
      ),
    ).toEqual({ kind: 'message', link: { kind: 'dm', channelId: '40' } });
  });

  it('friend_request / friend_accepted → S-HOME-10 of the other person, outside a server', () => {
    expect(
      inboxTarget(of({ type: 'friend_request', data: { actor_id: '2' } })),
    ).toEqual({
      kind: 'profile',
      userId: '2',
    });
    expect(
      inboxTarget(of({ type: 'friend_accepted', data: { actor_id: '3' } })),
    ).toEqual({
      kind: 'profile',
      userId: '3',
    });
  });

  it('report_reviewed: a message in a server → the channel at its end; anything else stays', () => {
    const reviewed = (data: object, channelType: 'text' | 'dm') =>
      of({
        type: 'report_reviewed',
        data,
        channel: { id: '20', name: 'hoi-dap', type: channelType },
      } as Partial<InboxItem> & Pick<InboxItem, 'type' | 'data'>);
    expect(
      inboxTarget(
        reviewed(
          {
            target_type: 'message',
            subject_id: '2',
            server_id: '10',
            channel_id: '20',
          },
          'text',
        ),
      ),
    ).toEqual({
      kind: 'message',
      link: { kind: 'channel', serverId: '10', channelId: '20' },
    });
    expect(
      inboxTarget(
        reviewed(
          {
            target_type: 'message',
            subject_id: '2',
            server_id: null,
            channel_id: '20',
          },
          'dm',
        ),
      ),
    ).toEqual({ kind: 'none' });
    expect(
      inboxTarget(
        reviewed(
          {
            target_type: 'user',
            subject_id: '2',
            server_id: '10',
            channel_id: null,
          },
          'text',
        ),
      ),
    ).toEqual({ kind: 'none' });
  });

  it('reports_pending → S-SET-05 pending; owner_transferred → S-SET-01; profile_reset → S-ME-01', () => {
    expect(
      inboxTarget(of({ type: 'reports_pending', data: { server_id: '10' } })),
    ).toEqual({
      kind: 'reports',
      serverId: '10',
    });
    expect(
      inboxTarget(
        of({
          type: 'owner_transferred',
          data: { actor_id: '2', server_id: '10' },
        }),
      ),
    ).toEqual({ kind: 'server-settings', serverId: '10' });
    expect(
      inboxTarget(
        of({ type: 'profile_reset', data: { reason: 'spam', message: null } }),
      ),
    ).toEqual({ kind: 'edit-profile' });
  });

  it('moderation: a timeout → the server at its last channel; kick / ban → nowhere', () => {
    const mod = (action: 'timeout' | 'timeout_changed' | 'kick' | 'ban') =>
      inboxTarget(
        of({
          type: 'moderation',
          data: { server_id: '10', action, timeout_until: null, reason: null },
        }),
      );
    expect(mod('timeout')).toEqual({ kind: 'server', serverId: '10' });
    expect(mod('timeout_changed')).toEqual({ kind: 'server', serverId: '10' });
    expect(mod('kick')).toEqual({ kind: 'none' });
    expect(mod('ban')).toEqual({ kind: 'none' });
  });

  it('server_removed → nowhere (only marked read)', () => {
    expect(
      inboxTarget(
        of({
          type: 'server_removed',
          data: {
            server_id: '10',
            server_name: 'x',
            reason: 'spam',
            message: null,
          },
        }),
      ),
    ).toEqual({ kind: 'none' });
  });
});

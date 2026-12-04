import { inboxNeeds, isVisible, type Seen } from './inbox-rules.js';

const all: Seen = {
  blocked: new Set(),
  viewable: new Set(['33']),
  memberOf: new Set(['22']),
  manages: new Set(['22']),
};
const msg = {
  actor_id: '11',
  server_id: '22',
  channel_id: '33',
  message_id: '44',
};
const task = {
  task_id: '5',
  server_id: '22',
  channel_id: '33',
  title: 'Ôn chương 4',
};
const row = (type: string, data: Record<string, unknown>) => ({ type, data });
const without = (k: keyof Seen) => ({ ...all, [k]: new Set<string>() });

describe('inbox: hidden when the source is gone (REQ-NOTIF-05, spec 06 › Chốt khi làm code)', () => {
  it('everything shows while I can see its source', () => {
    for (const r of [
      row('mention', { ...msg, via: 'user' }),
      row('reply', msg),
      row('task_assigned', { ...task, actor_id: '11', due_at: null }),
      row('task_reminder', {
        ...task,
        due_at: '2026-10-18T14:00:00Z',
        window: '2h',
        unassigned: false,
      }),
      row('task_unassigned', { ...task, actor_id: '11', reason: 'withdrew' }),
      row('owner_transferred', { actor_id: '11', server_id: '22' }),
      row('reports_pending', { server_id: '22' }),
      row('friend_request', { actor_id: '11' }),
      row('missed_call', {
        actor_id: '11',
        channel_id: '9',
        call_id: '8',
        has_video: false,
      }),
    ])
      expect([r.type, isVisible(r, all)]).toEqual([r.type, true]);
  });

  it('channel items go with VIEW_CHANNEL (left, kicked, banned, lost the channel)', () => {
    const seen = without('viewable');
    expect(isVisible(row('mention', { ...msg, via: 'everyone' }), seen)).toBe(
      false,
    );
    expect(isVisible(row('reply', msg), seen)).toBe(false);
    expect(
      isVisible(
        row('task_reminder', {
          ...task,
          due_at: '2026-10-18T14:00:00Z',
          window: '24h',
          unassigned: true,
        }),
        seen,
      ),
    ).toBe(false);
    expect(
      isVisible(
        row('report_reviewed', {
          target_type: 'message',
          subject_id: '11',
          server_id: '22',
          channel_id: '33',
        }),
        seen,
      ),
    ).toBe(false);
  });

  it('server items go with membership; reports_pending with MANAGE_MESSAGES', () => {
    expect(
      isVisible(
        row('owner_transferred', { actor_id: '11', server_id: '22' }),
        without('memberOf'),
      ),
    ).toBe(false);
    expect(
      isVisible(
        row('report_reviewed', {
          target_type: 'user',
          subject_id: '11',
          server_id: '22',
          channel_id: null,
        }),
        without('memberOf'),
      ),
    ).toBe(false);
    expect(
      isVisible(
        row('reports_pending', { server_id: '22' }),
        without('manages'),
      ),
    ).toBe(false);
  });

  it('a person blocked either way: their items go', () => {
    const seen = { ...all, blocked: new Set(['11']) };
    for (const r of [
      row('mention', { ...msg, via: 'user' }),
      row('friend_request', { actor_id: '11' }),
      row('friend_accepted', { actor_id: '11' }),
      row('missed_call', {
        actor_id: '11',
        channel_id: '9',
        call_id: '8',
        has_video: true,
      }),
      row('task_assigned', { ...task, actor_id: '11', due_at: null }),
    ])
      expect([r.type, isVisible(r, seen)]).toEqual([r.type, false]);
  });

  it('never hidden: moderation, server_removed, profile_reset, a report about a server or a DM', () => {
    const none: Seen = {
      blocked: new Set(['11']),
      viewable: new Set(),
      memberOf: new Set(),
      manages: new Set(),
    };
    for (const r of [
      row('moderation', {
        server_id: '22',
        action: 'ban',
        timeout_until: null,
        reason: null,
      }),
      row('server_removed', {
        server_id: '22',
        server_name: 'K22',
        reason: 'spam',
        message: null,
      }),
      row('profile_reset', { reason: 'spam', message: null }),
      row('report_reviewed', {
        target_type: 'server',
        subject_id: null,
        server_id: '22',
        channel_id: null,
      }),
      row('report_reviewed', {
        target_type: 'message',
        subject_id: '11',
        server_id: null,
        channel_id: '9',
      }),
    ])
      expect([r.type, isVisible(r, none)]).toEqual([r.type, true]);
  });

  it('a Task Board turned off does not hide task items (REQ-STUDY-06)', () => {
    // Nothing about the board is read: only VIEW_CHANNEL.
    expect(
      inboxNeeds(
        row('task_assigned', { ...task, actor_id: '11', due_at: null }),
      ),
    ).toEqual({
      actor: '11',
      channel: '33',
    });
  });

  it('says what to look up for a row', () => {
    expect(inboxNeeds(row('reports_pending', { server_id: '22' }))).toEqual({
      manage: '22',
    });
    expect(
      inboxNeeds(row('owner_transferred', { actor_id: '11', server_id: '22' })),
    ).toEqual({
      actor: '11',
      member: '22',
    });
    // auto (CR-29): actor_id is the locked former Owner, who caused nothing; a block does not hide it.
    expect(
      inboxNeeds(
        row('owner_transferred', {
          actor_id: '11',
          server_id: '22',
          auto: true,
        }),
      ),
    ).toEqual({ member: '22' });
    expect(
      inboxNeeds(
        row('moderation', {
          server_id: '22',
          action: 'kick',
          timeout_until: null,
          reason: null,
        }),
      ),
    ).toEqual({});
  });
});

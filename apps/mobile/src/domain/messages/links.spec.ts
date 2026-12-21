import { describe, expect, it } from 'vitest';
import {
  linkChipKind,
  messageLinkOf,
  parseNezfocusLink,
  taskIdOfLink,
} from './links';

describe('message links (REQ-MSG-05 CR-19)', () => {
  it('builds the server and the DM form', () => {
    expect(messageLinkOf('100', '7', '42')).toBe(
      'https://nezfocus.campusgig.tech/channels/100/7/42',
    );
    expect(messageLinkOf(null, '7', '42')).toBe(
      'https://nezfocus.campusgig.tech/dm/7/42',
    );
  });

  it('reads channel, message and DM links back, with or without a trailing slash', () => {
    expect(
      parseNezfocusLink('https://nezfocus.campusgig.tech/channels/100/7/42'),
    ).toEqual({
      kind: 'channel',
      serverId: '100',
      channelId: '7',
      messageId: '42',
    });
    expect(
      parseNezfocusLink('https://nezfocus.campusgig.tech/channels/100/7/'),
    ).toEqual({
      kind: 'channel',
      serverId: '100',
      channelId: '7',
      messageId: undefined,
    });
    expect(
      parseNezfocusLink('https://nezfocus.campusgig.tech/dm/7/42'),
    ).toEqual({
      kind: 'dm',
      channelId: '7',
      messageId: '42',
    });
  });

  it('leaves other paths and hosts as ordinary links', () => {
    for (const url of [
      'https://nezfocus.campusgig.tech/invite/k7Qm2xPa',
      'https://nezfocus.campusgig.tech/tasks/5',
      'https://nezfocus.campusgig.tech/channels/abc/7',
      'https://nezfocus.campusgig.tech/channels/1/2/3/4',
      'http://nezfocus.campusgig.tech/channels/1/2',
      'https://evil.app/channels/1/2',
      'không phải link',
    ])
      expect(parseNezfocusLink(url)).toBeNull();
  });
});

describe('linkChipKind (S-HOME-01 `nezfocus-links`)', () => {
  const to = { kind: 'channel', serverId: '100', channelId: '7' } as const;

  it('gives a Study Room `lamp-desk`, a plain voice channel `volume-2`', () => {
    expect(linkChipKind(to, { type: 'voice', focus_control: 'everyone' })).toBe(
      'study-room',
    );
    expect(linkChipKind(to, { type: 'voice', focus_control: 'managers' })).toBe(
      'study-room',
    );
    expect(linkChipKind(to, { type: 'voice', focus_control: 'off' })).toBe(
      'voice',
    );
  });

  it('gives a text channel, or one not loaded yet, `hash`', () => {
    expect(linkChipKind(to, { type: 'text', focus_control: 'off' })).toBe(
      'text',
    );
    expect(linkChipKind(to)).toBe('text');
  });

  it('gives a message link `message-square`, whatever the channel', () => {
    expect(
      linkChipKind(
        { ...to, messageId: '42' },
        { type: 'voice', focus_control: 'everyone' },
      ),
    ).toBe('message');
  });
});

describe('taskIdOfLink (SRS 3.1 `/tasks/<id>` → S-TASK-02)', () => {
  it('reads the task id', () => {
    expect(taskIdOfLink('https://nezfocus.campusgig.tech/tasks/123')).toBe(
      '123',
    );
    expect(taskIdOfLink('https://nezfocus.campusgig.tech/tasks/123/')).toBe(
      '123',
    );
  });
  it('anything else is not a task link', () => {
    expect(
      taskIdOfLink('https://nezfocus.campusgig.tech/tasks/abc'),
    ).toBeNull();
    expect(
      taskIdOfLink('https://nezfocus.campusgig.tech/tasks/1/2'),
    ).toBeNull();
    expect(taskIdOfLink('https://example.com/tasks/1')).toBeNull();
    expect(taskIdOfLink('http://nezfocus.campusgig.tech/tasks/1')).toBeNull();
    expect(taskIdOfLink('not a url')).toBeNull();
  });
});

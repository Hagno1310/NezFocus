import { beforeEach, describe, expect, it } from 'vitest';
import { createReadAcks } from './readAcks';
import { isUnread, unreadStore } from './unread';

const settle = () => new Promise((r) => setTimeout(r, 0));

describe('REQ-NOTIF-01: read acks', () => {
  let sent: [string, string][];
  let fail: unknown;
  const make = () =>
    createReadAcks({
      send: async (c, m) => {
        sent.push([c, m]);
        if (fail) throw fail;
      },
      refused: (err) => err === 'refused',
    });

  beforeEach(() => {
    sent = [];
    fail = null;
    unreadStore.setState(
      {
        a: {
          serverId: 'G1',
          lastRead: '5',
          lastMessage: '9',
          mentions: 2,
          count: 0,
        },
      },
      true,
    );
  });

  it('the badge goes at once, before MESSAGE_ACK comes back', () => {
    make().ack('a', '9');
    expect(isUnread(unreadStore.getState().a)).toBe(false);
    expect(unreadStore.getState().a!.mentions).toBe(0);
  });

  it('read halfway: still unread, the backend counts the mentions left', () => {
    make().ack('a', '7');
    expect(unreadStore.getState().a).toMatchObject({
      lastRead: '7',
      mentions: 2,
    });
  });

  it('lost on the network: sent again on reconnect, once', async () => {
    const acks = make();
    fail = 'network';
    acks.ack('a', '9');
    await settle();
    fail = null;
    acks.resend();
    await settle();
    acks.resend();
    expect(sent).toEqual([
      ['a', '9'],
      ['a', '9'],
    ]);
  });

  it('refused by the backend, or signed out: not sent again', async () => {
    const acks = make();
    fail = 'refused';
    acks.ack('a', '9');
    await settle();
    acks.resend();
    fail = 'network';
    acks.ack('a', '9');
    await settle();
    acks.reset();
    acks.resend();
    expect(sent).toHaveLength(2);
  });
});

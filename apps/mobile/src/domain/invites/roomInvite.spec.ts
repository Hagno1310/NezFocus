import { describe, expect, it } from 'vitest';
import { roomShareUrl } from './roomInvite';

const ids = { serverId: '1', channelId: '7' };

describe('Mời vào phòng (REQ-STUDY-16)', () => {
  it('AC1: CREATE_INVITE → my invite for the room, with ?channel=', async () => {
    const made: string[] = [];
    const url = await roomShareUrl({
      ...ids,
      canInvite: true,
      invite: async (channelId) => {
        made.push(channelId);
        return { code: 'k7Qm2xPa' };
      },
    });
    expect(made).toEqual(['7']);
    expect(url).toBe(
      'https://nezfocus.campusgig.tech/invite/k7Qm2xPa?channel=7',
    );
  });

  it('AC4: no CREATE_INVITE → the channel deep link, no invite made', async () => {
    const url = await roomShareUrl({
      ...ids,
      canInvite: false,
      invite: async () => {
        throw new Error('should not be called');
      },
    });
    expect(url).toBe('https://nezfocus.campusgig.tech/channels/1/7');
  });

  it('the invite cannot be made (offline) → no link', async () => {
    const url = await roomShareUrl({
      ...ids,
      canInvite: true,
      invite: async () => {
        throw new Error('offline');
      },
    });
    expect(url).toBeNull();
  });
});

import { describe, expect, it } from 'vitest';
import { createPermissionSwitches } from './permissionSwitches';

describe('createPermissionSwitches (S-SET-02 edit-role)', () => {
  it('saves quick taps one at a time, each with every switch still waiting', async () => {
    const flip = createPermissionSwitches<string>();
    const sent: object[] = [];
    let running = 0;
    const shown: object[] = [];
    const calls = {
      save: async (flips: object) => {
        expect(++running).toBe(1);
        sent.push(flips);
        // The first answer is the slowest, as when it reaches the backend last.
        await new Promise((r) => setTimeout(r, 10 / sent.length));
        running--;
        return null;
      },
      shown: (flips: object) => shown.push(flips),
      failed: () => expect.unreachable(),
    };
    void flip('KICK_MEMBERS', true, calls);
    void flip('BAN_MEMBERS', true, calls);
    void flip('BAN_MEMBERS', false, calls);
    await flip('MODERATE_MEMBERS', true, calls);
    expect(sent[0]).toEqual({
      KICK_MEMBERS: true,
      BAN_MEMBERS: false,
      MODERATE_MEMBERS: true,
    });
    expect(sent.at(-1)).toMatchObject({ MODERATE_MEMBERS: true });
    expect(shown.at(-1)).toEqual({});
  });

  it('a failed save puts only its own switch back and the next still goes', async () => {
    const flip = createPermissionSwitches<string>();
    const sent: object[] = [];
    const failed: string[] = [];
    const calls = {
      save: async (flips: object) => (sent.push(flips) === 1 ? 'failed' : null),
      shown: () => {},
      failed: (error: string) => void failed.push(error),
    };
    void flip('KICK_MEMBERS', true, calls);
    await flip('BAN_MEMBERS', true, calls);
    expect(failed).toEqual(['failed']);
    expect(sent.at(-1)).toEqual({ BAN_MEMBERS: true });
  });
});

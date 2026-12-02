import { describe, expect, it, vi } from 'vitest';
import { createNotificationAsk } from './notificationAsk';

const prompt = (needed: boolean) => ({
  needed: vi.fn(async () => needed),
  answer: vi.fn(async (_allow: boolean) => undefined),
});

describe('requestNotificationPermission (REQ-NOTIF-02, S-ROOM-09)', () => {
  it('asked before (or allowed): resolves at once, no screen', async () => {
    const p = prompt(false);
    const ask = createNotificationAsk(p);
    await ask.request('first-focus');
    expect(ask.store.getState().kind).toBeNull();
    expect(p.answer).not.toHaveBeenCalled();
  });

  it('the first time: shows the screen of that kind, resolves once answered', async () => {
    const p = prompt(true);
    const ask = createNotificationAsk(p);
    let done = false;
    const asked = ask.request('first-server').then(() => {
      done = true;
    });
    await vi.waitFor(() =>
      expect(ask.store.getState().kind).toBe('first-server'),
    );
    expect(done).toBe(false);
    await ask.store.getState().answer!(true);
    await asked;
    expect(p.answer).toHaveBeenCalledWith(true);
    expect(ask.store.getState().kind).toBeNull();
  });

  it('"Để sau" goes on with the flow too, without the system dialog', async () => {
    const p = prompt(true);
    const ask = createNotificationAsk(p);
    const asked = ask.request('first-focus');
    await vi.waitFor(() => expect(ask.store.getState().answer).not.toBeNull());
    await ask.store.getState().answer!(false);
    await asked;
    expect(p.answer).toHaveBeenCalledWith(false);
  });

  it('a second request while the screen shows waits for the same answer', async () => {
    const p = prompt(true);
    const ask = createNotificationAsk(p);
    const first = ask.request('first-server');
    const second = ask.request('first-focus');
    await vi.waitFor(() => expect(ask.store.getState().answer).not.toBeNull());
    expect(ask.store.getState().kind).toBe('first-server');
    await ask.store.getState().answer!(true);
    await Promise.all([first, second]);
    expect(p.answer).toHaveBeenCalledTimes(1);
  });
});

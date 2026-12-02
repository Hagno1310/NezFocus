import { watchExpiry } from './expiry';

const T0 = Date.parse('2026-10-19T10:20:00Z');
const EXPIRES = '2026-10-19T22:20:00Z'; // spec W4 world A: 12 hours after 10:20

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(T0);
});
afterEach(() => vi.useRealTimers());

describe('watchExpiry (REQ-ADMIN-01 AC3, spec W4 Q4 / B1 / B2)', () => {
  it('fires exactly at expires_at, without waiting for an API call', () => {
    const expired = vi.fn();
    watchExpiry(EXPIRES, () => 0, expired);
    vi.advanceTimersByTime(12 * 3_600_000 - 1);
    expect(expired).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(expired).toHaveBeenCalledTimes(1);
  });

  it('follows the server clock, not the machine clock', () => {
    const expired = vi.fn();
    // The machine runs 5 minutes behind the server.
    watchExpiry(EXPIRES, () => 5 * 60_000, expired);
    vi.advanceTimersByTime(12 * 3_600_000 - 5 * 60_000);
    expect(expired).toHaveBeenCalledTimes(1);
  });

  it('fires at once when already past', () => {
    const expired = vi.fn();
    vi.setSystemTime(Date.parse(EXPIRES) + 1000);
    watchExpiry(EXPIRES, () => 0, expired);
    expect(expired).toHaveBeenCalledTimes(1);
  });

  it('checks again when the tab comes back after the laptop slept', () => {
    const expired = vi.fn();
    watchExpiry(EXPIRES, () => 0, expired);
    // Sleep: the clock jumps, the timer has not run yet.
    vi.setSystemTime(Date.parse(EXPIRES) + 60_000);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(expired).toHaveBeenCalledTimes(1);
    vi.runAllTimers();
    expect(expired).toHaveBeenCalledTimes(1);
  });

  it('stops when told to', () => {
    const expired = vi.fn();
    const stop = watchExpiry(EXPIRES, () => 0, expired);
    stop();
    vi.advanceTimersByTime(13 * 3_600_000);
    window.dispatchEvent(new Event('focus'));
    expect(expired).not.toHaveBeenCalled();
  });
});

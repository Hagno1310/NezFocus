import { describe, expect, it, vi } from 'vitest';

vi.mock('expo-localization', () => ({
  getCalendars: () => [{ timeZone: 'Asia/Saigon' }],
}));

const { canonicalZone, deviceTimeZone } = await import('./timeZoneList');

describe('device time zone', () => {
  it('maps old IANA names to the ones the zone list uses', () => {
    expect(canonicalZone('Asia/Saigon')).toBe('Asia/Ho_Chi_Minh');
    expect(canonicalZone('Asia/Calcutta')).toBe('Asia/Kolkata');
    expect(canonicalZone('Europe/Paris')).toBe('Europe/Paris');
  });

  it('reports a Vietnamese phone as Asia/Ho_Chi_Minh', () => {
    expect(deviceTimeZone()).toBe('Asia/Ho_Chi_Minh');
  });
});

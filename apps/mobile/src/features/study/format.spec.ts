import { describe, expect, it } from 'vitest';
import i18next from 'i18next';
import type { RoomTimer } from '@nezfocus/shared';
import { vi } from '../../shared/i18n/vi';
import { listPhaseText, phaseTextString, roomListLabel } from './format';

const i18n = i18next.createInstance();
void i18n.init({
  resources: { vi: { translation: vi } },
  lng: 'vi',
  interpolation: { escapeValue: false },
});
const t = i18n.t;
const MIN = 60_000;

const timer = (o: Partial<RoomTimer>): RoomTimer => ({
  status: 'running',
  phase: 'focus',
  remainingMs: 18 * MIN + 42_000,
  totalMs: 25 * MIN,
  round: 1,
  next: null,
  long: false,
  pending: null,
  ...o,
});

// C-16 `list` (board PB label · PB time · PB unit): only the minutes are Unbounded.
describe('listPhaseText (C-16 list)', () => {
  it('splits "Tập trung · còn 18 phút" so the number stands alone', () => {
    expect(listPhaseText(t, 'focus', 18 * MIN + 42_000)).toEqual({
      label: 'Tập trung · còn',
      time: '18',
      unit: 'phút',
    });
  });

  it('reads "còn dưới 1 phút" under a minute', () => {
    const text = listPhaseText(t, 'short_break', 40_000);
    expect(text).toEqual({
      label: 'Nghỉ ngắn · còn dưới',
      time: '1',
      unit: 'phút',
    });
    expect(phaseTextString(text)).toBe('Nghỉ ngắn · còn dưới 1 phút');
  });

  it('waiting: "Hết giờ nghỉ · còn 8 phút để học tiếp"', () => {
    const text = listPhaseText(t, 'waiting', 8 * MIN + 5_000);
    expect(text.time).toBe('8');
    expect(phaseTextString(text)).toBe('Hết giờ nghỉ · còn 8 phút để học tiếp');
  });
});

describe('roomListLabel (C-05 focus-running, S-STUDY-01)', () => {
  it('a paused room has no number', () => {
    expect(roomListLabel(t, timer({ status: 'paused' }))).toEqual({
      label: 'Tạm dừng',
    });
  });

  it('a running room gives the minutes apart', () => {
    expect(
      phaseTextString(roomListLabel(t, timer({ phase: 'long_break' }))),
    ).toBe('Nghỉ dài · còn 18 phút');
  });
});

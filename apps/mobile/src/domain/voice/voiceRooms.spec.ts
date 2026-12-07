import type { VoiceRoomMember } from '@nezfocus/shared';
import { describe, expect, it } from 'vitest';
import {
  keepOrder,
  orderSeats,
  ringOrder,
  ringScale,
  ringSeats,
  seatChange,
} from './voiceRooms';

const seat = (
  user_id: string,
  minute: number,
  extra: Partial<VoiceRoomMember> = {},
): VoiceRoomMember => ({
  user_id,
  channel_id: '700',
  server_id: '10',
  self_mute: true,
  self_video: false,
  mod_muted: false,
  joined_at: `2026-11-26T14:${String(minute).padStart(2, '0')}:00.000Z`,
  away: false,
  ...extra,
});

describe('C-18 `voice` order', () => {
  it('me → friends → camera / mic on → joined earlier', () => {
    const seats = [
      seat('stranger-early', 1),
      seat('talker', 5, { self_mute: false }),
      seat('friend', 9),
      seat('me', 10),
      seat('stranger-late', 2),
    ];
    expect(
      orderSeats(seats, 'me', new Set(['friend'])).map((m) => m.user_id),
    ).toEqual(['me', 'friend', 'talker', 'stranger-early', 'stranger-late']);
  });

  it('after the first look newcomers join the end and a mic turned on moves nobody', () => {
    const first = keepOrder(
      null,
      [seat('b', 1), seat('c', 2)],
      'me',
      new Set(),
    );
    const next = keepOrder(
      first,
      [seat('b', 1), seat('c', 2, { self_mute: false }), seat('d', 3)],
      'me',
      new Set(),
    );
    expect(next).toEqual(['b', 'c', 'd']);
  });

  it('joining the room I was previewing puts "Bạn" first; leavers drop out', () => {
    expect(
      keepOrder(['b', 'c'], [seat('c', 2), seat('me', 3)], 'me', new Set()),
    ).toEqual(['me', 'c']);
  });
});

describe('C-06 ring seats (Room Session)', () => {
  it('the Host comes right after me, before friends', () => {
    const seats = [seat('friend', 1), seat('host', 5), seat('me', 9)];
    expect(
      orderSeats(seats, 'me', new Set(['friend']), 'host').map(
        (m) => m.user_id,
      ),
    ).toEqual(['me', 'host', 'friend']);
  });

  it('13+ people: 11 seats and "+N"; a freed seat goes to the highest priority in "+N"', () => {
    const people = Array.from({ length: 13 }, (_, i) => seat(`p${i}`, i + 1));
    const all = [seat('me', 0), ...people, seat('friend', 30)];
    const first = ringOrder(null, all, 'me', new Set(['friend']), null);
    expect(ringSeats(first)).toEqual({
      seated: first.slice(0, 11),
      more: 4,
    });
    expect(first.slice(0, 3)).toEqual(['me', 'friend', 'p0']);
    // p1 leaves: the friend is seated already, so the earliest of "+N" (p9) moves in.
    const after = ringOrder(
      first,
      all.filter((m) => m.user_id !== 'p1'),
      'me',
      new Set(['friend']),
      null,
    );
    expect(after.slice(0, 11)).toEqual([
      'me',
      'friend',
      'p0',
      ...['p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9'],
    ]);
    expect(ringSeats(after).seated).toHaveLength(11);
    expect(ringSeats(after).more).toBe(3);
  });

  it('a talker in "+N" takes a freed seat before people who came earlier', () => {
    const people = Array.from({ length: 13 }, (_, i) => seat(`p${i}`, i + 1));
    const first = ringOrder(
      null,
      [seat('me', 0), ...people],
      'me',
      new Set(),
      null,
    );
    const talking = people.map((m) =>
      m.user_id === 'p12' ? { ...m, self_mute: false } : m,
    );
    const next = ringOrder(
      first,
      [seat('me', 0), ...talking.filter((m) => m.user_id !== 'p1')],
      'me',
      new Set(),
      null,
    );
    expect(next[10]).toBe('p12');
  });

  it('12 or fewer: everyone has a seat', () => {
    const ids = ['me', 'a', 'b'];
    expect(ringSeats(ids)).toEqual({ seated: ids, more: 0 });
  });
});

describe('C-06 ring fit on a short phone', () => {
  // Numbers measured on a 360 × 800 phone with 3-button navigation (alone): box 388, ring 328.
  it('shrinks just enough for the lines under it, whatever scale it was measured at', () => {
    const k = ringScale(388, 412, 1, 328);
    expect(k).toBeCloseTo(0.927, 3);
    // Measured again after shrinking: the same answer, no creeping down.
    expect(ringScale(388, 412 - 328 * (1 - k), k, 328)).toBeCloseTo(k, 6);
  });

  it('stays 1 when it fits and never goes below 0.8', () => {
    expect(ringScale(500, 412, 1, 328)).toBe(1);
    expect(ringScale(200, 412, 1, 328)).toBe(0.8);
  });
});

describe('room join / leave sound (DESIGN.md › Âm thanh)', () => {
  const update = (user_id: string, channel_id: string | null) =>
    ({
      t: 'VOICE_STATE_UPDATE',
      d: {
        ...seat(user_id, 1),
        channel_id,
        joined_at: channel_id ? '2026-11-26T14:05:00.000Z' : null,
      },
    }) as Parameters<typeof seatChange>[1];
  const seats = { b: seat('b', 0) };

  it('someone coming into my room → join', () => {
    expect(seatChange({}, update('b', '700'), '700')).toBe('join');
  });
  it('someone leaving my room → leave', () => {
    expect(seatChange(seats, update('b', null), '700')).toBe('leave');
    expect(seatChange(seats, update('b', '701'), '700')).toBe('leave');
  });
  it('a mute / camera change in my room → nothing', () => {
    expect(seatChange(seats, update('b', '700'), '700')).toBeNull();
  });
  it('another room, or not in a room → nothing', () => {
    expect(seatChange({}, update('b', '701'), '700')).toBeNull();
    expect(seatChange({}, update('b', '700'), null)).toBeNull();
  });
});

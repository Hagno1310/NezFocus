import {
  decide,
  initialDecision,
  MESSAGE_MAX,
  NOTE_MAX,
  type DecisionAction,
} from './decisionState';

const ACTIONS: DecisionAction[] = [
  { id: 'dismiss', label: 'Bỏ qua', fields: ['note'] },
  { id: 'delete', label: 'Xóa tin', fields: ['note'] },
  {
    id: 'suspend',
    label: 'Khóa tài khoản',
    fields: ['duration', 'reason', 'deleteMessage', 'message', 'note'],
  },
];

const start = (reason: string | null = null) =>
  initialDecision({ reason, deleteMessage: true });

describe('DecisionPanel state (C-50)', () => {
  it('starts with no action: nothing to confirm', () => {
    const state = start();
    expect(state.action).toBeNull();
    expect(decide.canConfirm(state)).toBe(false);
  });

  it('can confirm once an action is chosen', () => {
    const state = decide.choose(start(), 'dismiss');
    expect(decide.canConfirm(state)).toBe(true);
  });

  it('an action needing a reason with none → missing-reason, nothing sent', () => {
    let state = decide.choose(start(), 'suspend');
    const result = decide.confirm(state, ACTIONS);
    expect(result.ok).toBe(false);
    state = result.state;
    expect(state.missingReason).toBe(true);

    state = decide.set(state, 'reason', 'fraud');
    expect(state.missingReason).toBe(false);
    expect(decide.confirm(state, ACTIONS).ok).toBe(true);
  });

  it('a reason picked from the first report is there already (REQ-SAFE-02)', () => {
    const state = decide.choose(start('fraud'), 'suspend');
    expect(decide.confirm(state, ACTIONS).ok).toBe(true);
  });

  it('an action without a reason field confirms without one', () => {
    const state = decide.choose(start(), 'delete');
    expect(decide.confirm(state, ACTIONS).ok).toBe(true);
  });

  it('cuts the message at 200 and the note at 500 (SRS v1.10)', () => {
    let state = decide.set(start(), 'message', 'x'.repeat(250));
    state = decide.set(state, 'note', 'y'.repeat(600));
    expect(state.message).toHaveLength(MESSAGE_MAX);
    expect(state.note).toHaveLength(NOTE_MAX);
  });

  it('sends only the fields the chosen action has', () => {
    let state = decide.choose(start('fraud'), 'dismiss');
    state = decide.set(state, 'message', 'không gửi');
    state = decide.set(state, 'note', '  Đã xem  ');
    const result = decide.confirm(state, ACTIONS);
    expect(result.ok && result.values).toEqual({
      action: 'dismiss',
      note: 'Đã xem',
    });
  });

  it('a full suspension carries every field', () => {
    let state = decide.choose(start('harassment'), 'suspend');
    state = decide.set(state, 'duration', '7d');
    state = decide.set(state, 'message', 'Đe dọa người khác.');
    const result = decide.confirm(state, ACTIONS);
    expect(result.ok && result.values).toEqual({
      action: 'suspend',
      duration: '7d',
      reason: 'harassment',
      deleteMessage: true,
      message: 'Đe dọa người khác.',
    });
  });
});

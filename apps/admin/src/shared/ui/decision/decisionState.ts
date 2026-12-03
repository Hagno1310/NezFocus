import { capChars } from '../../format/text';

// C-50 DecisionPanel: what the admin has chosen so far. The page owns the actions (by subject
// type, SRS REQ-ADMIN-03) and the API call; this keeps the rules every page shares.

// SRS v1.10 REQ-ADMIN-03: message to the person ≤ 200, internal note ≤ 500.
export const MESSAGE_MAX = 200;
export const NOTE_MAX = 500;

export type DecisionField =
  'duration' | 'reason' | 'deleteMessage' | 'message' | 'note';

export type DecisionAction = {
  id: string;
  label: string;
  // The groups shown under the actions when this one is chosen, in panel order.
  fields: DecisionField[];
  // ActionOption disabled with its reason line, e.g. "Tài khoản đang chờ xóa".
  disabledReason?: string;
  // A line under an option that stays possible (W1 `server-deleted-by-owner`).
  note?: string;
};

export type DecisionState = {
  action: string | null;
  duration: string | null;
  reason: string | null;
  deleteMessage: boolean;
  message: string;
  note: string;
  missingReason: boolean;
};

export type DecisionValues = {
  action: string;
  duration?: string;
  reason?: string;
  deleteMessage?: boolean;
  message?: string;
  note?: string;
};

// Defaults when the panel opens: no action; the reason of the first report (REQ-SAFE-02);
// "Xóa luôn tin" ticked while the message still exists.
export function initialDecision({
  reason = null,
  duration = null,
  deleteMessage = false,
}: {
  reason?: string | null;
  duration?: string | null;
  deleteMessage?: boolean;
} = {}): DecisionState {
  return {
    action: null,
    duration,
    reason,
    deleteMessage,
    message: '',
    note: '',
    missingReason: false,
  };
}

type Settable = Omit<DecisionState, 'action' | 'missingReason'>;

export const decide = {
  choose: (state: DecisionState, action: string): DecisionState => ({
    ...state,
    action,
    missingReason: false,
  }),

  set<K extends keyof Settable>(
    state: DecisionState,
    field: K,
    value: Settable[K],
  ): DecisionState {
    const capped =
      field === 'message'
        ? capChars(value as string, MESSAGE_MAX)
        : field === 'note'
          ? capChars(value as string, NOTE_MAX)
          : value;
    return {
      ...state,
      [field]: capped,
      missingReason: field === 'reason' ? false : state.missingReason,
    };
  },

  canConfirm: (state: DecisionState) => state.action !== null,

  // `missing-reason`: confirming an action that needs a reason without one sends nothing.
  confirm(
    state: DecisionState,
    actions: DecisionAction[],
  ):
    | { ok: true; values: DecisionValues; state: DecisionState }
    | { ok: false; state: DecisionState } {
    const action = actions.find((a) => a.id === state.action);
    if (!action) return { ok: false, state };
    const has = (field: DecisionField) => action.fields.includes(field);
    if (has('reason') && !state.reason)
      return { ok: false, state: { ...state, missingReason: true } };

    const values: DecisionValues = { action: action.id };
    if (has('duration') && state.duration) values.duration = state.duration;
    if (has('reason') && state.reason) values.reason = state.reason;
    if (has('deleteMessage')) values.deleteMessage = state.deleteMessage;
    if (has('message') && state.message.trim())
      values.message = state.message.trim();
    if (has('note') && state.note.trim()) values.note = state.note.trim();
    return { ok: true, values, state };
  },
};

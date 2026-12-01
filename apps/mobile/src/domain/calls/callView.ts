import type { Call } from '@nezfocus/shared';

// What only this device knows: the LiveKit link, my camera, and that the 30 s ran out here.
export type CallLocal = {
  link: 'idle' | 'connected' | 'reconnecting';
  camera: boolean;
  dropped: boolean; // S-CALL-EDGE `call-dropped`: I ended it after 30 s of `reconnecting`
  incoming?: boolean; // they called me (S-CALL-02 while it rings)
  answering?: boolean; // I pressed Nghe here: an `active` from elsewhere is not mine
};

export type CallState =
  | 'incoming'
  | 'incoming-video'
  | 'calling'
  | 'calling-video'
  | 'connecting'
  | 'in-call'
  | 'reconnecting'
  | 'declined'
  | 'busy'
  | 'no-answer'
  | 'connect-failed'
  | 'call-dropped'
  | 'ended'
  | 'closed';

export type CallControl =
  | 'mic'
  | 'speaker'
  | 'camera'
  | 'cancel'
  | 'end'
  | 'close'
  | 'callBack'
  | 'decline'
  | 'accept';

// `text` is an i18n key under `call.`; `clock` the mm:ss part.
export type CallStatusLine = { text?: string; clock?: string };

export type CallView = {
  state: CallState;
  status: CallStatusLine;
  controls: CallControl[];
  top: { minimize: boolean; chat: boolean };
  autoClose: boolean; // `ended`: back to the DM after 2 s
};

// Spec 09 › Thời gian: mm:ss, from one hour h:mm:ss.
export function callClock(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  const pad = (n: number) => String(n).padStart(2, '0');
  const h = Math.floor(s / 3600);
  const mmss = `${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
  return h ? `${h}:${mmss}` : mmss;
}

const since = (iso: string | null, until: Date) =>
  iso ? (until.getTime() - Date.parse(iso)) / 1000 : 0;

const live = (
  state: CallState,
  status: CallStatusLine,
  controls: CallControl[],
): CallView => ({
  state,
  status,
  controls,
  top: { minimize: true, chat: true },
  autoClose: false,
});

const over = (state: CallState, status: CallStatusLine): CallView => ({
  state,
  status,
  controls: ['close', 'callBack'],
  top: { minimize: false, chat: true },
  autoClose: false,
});

export function callView(call: Call, local: CallLocal, now: Date): CallView {
  // Đổi camera sits on my tile, not in the row (spec 09, chốt 01/12/2026).
  const media: CallControl[] = ['mic', 'speaker', 'camera'];
  if (local.incoming) {
    // S-CALL-02 › Nghe → S-CALL-01 `connecting` at once, not the ringing screen until the server answers.
    if (call.status === 'ringing' && local.answering)
      return live('connecting', { text: 'connecting' }, [...media, 'end']);
    // S-CALL-02: Từ chối / Nghe only; it closes when it stops ringing unanswered.
    if (call.status === 'ringing')
      return {
        state: call.has_video ? 'incoming-video' : 'incoming',
        status: { text: call.has_video ? 'incomingVideo' : 'incomingVoice' },
        controls: ['decline', 'accept'],
        top: { minimize: false, chat: false },
        autoClose: false,
      };
    if (call.status === 'missed' || call.status === 'declined') return closed;
  }
  switch (call.status) {
    case 'ringing':
      // Audio calling has no Camera (S-CALL-01 `calling`); video starts with it on.
      return call.has_video
        ? live('calling-video', { text: 'callingVideo' }, [...media, 'cancel'])
        : live('calling', { text: 'calling' }, ['mic', 'speaker', 'cancel']);
    case 'active':
      if (local.link === 'idle')
        return live('connecting', { text: 'connecting' }, [...media, 'end']);
      if (local.link === 'reconnecting')
        return live('reconnecting', { text: 'reconnecting' }, [
          ...media,
          'end',
        ]);
      return live(
        'in-call',
        { clock: callClock(since(call.accepted_at, now)) },
        [...media, 'end'],
      );
    case 'declined':
      return over('declined', { text: 'declined' });
    case 'failed':
      return over('connect-failed', { text: 'connectFailed' });
    case 'missed':
      if (call.end_reason === 'busy') return over('busy', { text: 'busy' });
      if (call.end_reason === 'no_answer')
        return over('no-answer', { text: 'noAnswer' });
      // Cancelled by me, or a block while ringing: nothing to read, back to where I was.
      return closed;
    case 'ended': {
      const clock = callClock(
        since(call.accepted_at, new Date(call.ended_at ?? now)),
      );
      if (local.dropped)
        return over('call-dropped', { text: 'dropped', clock });
      return {
        state: 'ended',
        status: { text: 'ended', clock },
        controls: [],
        top: { minimize: false, chat: false },
        autoClose: true,
      };
    }
  }
}

const closed: CallView = {
  state: 'closed',
  status: {},
  controls: [],
  top: { minimize: false, chat: false },
  autoClose: true,
};

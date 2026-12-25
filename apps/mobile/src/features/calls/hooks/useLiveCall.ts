import { useStore } from 'zustand';
import { callStore } from '../../../domain/calls/callSession';
import { callView } from '../../../domain/calls/callView';
import { useNow } from '../../study/hooks/useSolo';

// A call going on but not on screen (⌄ / Back / 💬): what MiniPlayer · call, the `call-active`
// strip and the ô nổi show. null while S-CALL-01 / S-CALL-02 is up or nothing is going on.
export function useLiveCall() {
  const s = useStore(callStore);
  const now = useNow(s.call ? 1000 : null);
  if (!s.call || !s.peer || s.shown) return null;
  const live =
    s.call.status === 'active' ||
    (s.call.status === 'ringing' && !s.local.incoming);
  if (!live) return null;
  return {
    ...s,
    call: s.call,
    peer: s.peer,
    view: callView(s.call, s.local, now),
  };
}

// Spec W4 Q5: signing out in one tab sends every tab of the browser to sign-in at once;
// B6: signing in in one tab moves the tabs waiting on the sign-in page along.
export type CrossTabMessage = 'signed_in' | 'signed_out';

const CHANNEL = 'nezfocus-admin-session';

export function createCrossTab() {
  // ponytail: when a browser without BroadcastChannel must work: use the `storage` event (until
  // then such tabs only notice on their next API call).
  const channel =
    typeof BroadcastChannel === 'undefined'
      ? null
      : new BroadcastChannel(CHANNEL);
  return {
    post(message: CrossTabMessage) {
      channel?.postMessage(message);
    },
    listen(handler: (message: CrossTabMessage) => void) {
      const onMessage = (event: MessageEvent) => {
        if (event.data === 'signed_in' || event.data === 'signed_out')
          handler(event.data);
      };
      channel?.addEventListener('message', onMessage);
      return () => channel?.removeEventListener('message', onMessage);
    },
    close() {
      channel?.close();
    },
  };
}

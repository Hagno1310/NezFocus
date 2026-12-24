import { newerId, readLocally, unreadStore } from './unread';

// REQ-NOTIF-01: an ack shows at once on this phone; one that did not reach the backend is kept
// and sent again on READY / RESUMED (unreadLifecycle).
export function createReadAcks({
  send,
  refused,
}: {
  send: (channelId: string, messageId: string) => Promise<void>;
  refused: (err: unknown) => boolean; // the backend said no: sending again is no use
}) {
  const unsent = new Map<string, string>();

  const go = (channelId: string, messageId: string) =>
    send(channelId, messageId).then(
      () => done(channelId, messageId),
      (err: unknown) => {
        if (refused(err)) done(channelId, messageId);
      },
    );
  const done = (channelId: string, messageId: string) => {
    if (unsent.get(channelId) === messageId) unsent.delete(channelId);
  };

  return {
    ack(channelId: string, messageId: string) {
      if (newerId(messageId, unsent.get(channelId)))
        unsent.set(channelId, messageId);
      unreadStore.setState((s) => readLocally(s, channelId, messageId), true);
      void go(channelId, messageId);
    },
    resend() {
      for (const [channelId, messageId] of unsent)
        void go(channelId, messageId);
    },
    reset: () => unsent.clear(),
  };
}

import { createStore } from 'zustand/vanilla';

// S-ROOM-09: `first-focus` (a Focus Session) or `first-server` (creating / joining a server).
export type NotificationAskKind = 'first-focus' | 'first-server';

type NotificationPrompt = {
  needed(): Promise<boolean>; // never asked and not yet allowed
  answer(allow: boolean): Promise<void>; // the system dialog, or only "asked"
};

type NotificationAskState = {
  kind: NotificationAskKind | null;
  answer: ((allow: boolean) => Promise<void>) | null;
};

// REQ-NOTIF-02: the flow waits for the answer, "Để sau" too (it goes on with no system dialog).
export function createNotificationAsk(prompt: NotificationPrompt) {
  const store = createStore<NotificationAskState>(() => ({
    kind: null,
    answer: null,
  }));
  let pending: Promise<void> | null = null;
  const ask = async (kind: NotificationAskKind) => {
    if (!(await prompt.needed().catch(() => false))) return;
    await new Promise<void>((resolve) =>
      store.setState({
        kind,
        answer: async (allow) => {
          await prompt.answer(allow).catch(() => undefined);
          store.setState({ kind: null, answer: null });
          resolve();
        },
      }),
    );
  };
  const request = (kind: NotificationAskKind) =>
    (pending ??= ask(kind).finally(() => {
      pending = null;
    }));
  return { store, request };
}

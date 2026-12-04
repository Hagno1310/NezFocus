import { createStore } from 'zustand/vanilla';

// "Xem" on the removed-while-offline Toast opens the tab at the top of the list (CR-17 #15).
export const inboxTop = createStore<number>(() => 0);

export const requestInboxTop = () => inboxTop.setState(Date.now(), true);

import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';

// NFR-MOB-14: TabBar and MiniPlayer step aside while the keyboard is open.
export function useKeyboardVisible() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () =>
      setVisible(true),
    );
    const hide = Keyboard.addListener('keyboardDidHide', () =>
      setVisible(false),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return visible;
}

// C-25 `inline` (the Composer's emoji panel) sits in the keyboard's place, so the bars
// step aside for it as for the keyboard.
let panelOpen = false;
const panelListeners = new Set<(open: boolean) => void>();
export function setInputPanelOpen(open: boolean) {
  panelOpen = open;
  panelListeners.forEach((l) => l(open));
}
export function useInputPanelOpen() {
  const [open, setOpen] = useState(panelOpen);
  useEffect(() => {
    panelListeners.add(setOpen);
    return () => {
      panelListeners.delete(setOpen);
    };
  }, []);
  return open;
}

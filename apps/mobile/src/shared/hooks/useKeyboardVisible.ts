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

// Whether the emoji panel is open; the tab bar hides for it like for the keyboard.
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

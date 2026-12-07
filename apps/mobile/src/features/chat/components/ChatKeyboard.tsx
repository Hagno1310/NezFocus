import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { setInputPanelOpen } from '../../../shared/hooks/useKeyboardVisible';
import { useTheme } from '../../../shared/theme';
import { EmojiGrid } from '../../../shared/ui/EmojiPicker';

const PANEL_MIN = 240;
const OPEN_MS = 200;

// Swaps the keyboard for the emoji panel; the keyboard itself moves the chat the default way.
export function useChatKeyboard(input: {
  current: { focus: () => void } | null;
}) {
  const panel = useSharedValue(0);
  const lastKeyboard = useRef(0);
  const [open, setOpen] = useState(false);
  const [panelHeight, setPanelHeight] = useState(0);
  const { bottom } = useSafeAreaInsets();

  useEffect(() => setInputPanelOpen(open), [open]);
  useEffect(() => () => setInputPanelOpen(false), []);

  // Once the keyboard is up, remember its height and close the panel.
  useEffect(() => {
    const sub = Keyboard.addListener('keyboardDidShow', (e) => {
      lastKeyboard.current = e.endCoordinates.height;
      panel.set(0);
      setOpen(false);
    });
    return () => sub.remove();
  }, [panel]);

  const close = () => {
    panel.set(withTiming(0, { duration: OPEN_MS }));
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => sub.remove();
  });

  const toggle = () => {
    if (open) {
      input.current?.focus();
      return;
    }
    // Panel height matches the keyboard.
    const h = Math.max(PANEL_MIN, lastKeyboard.current - bottom);
    setPanelHeight(h);
    setOpen(true);
    panel.set(Keyboard.isVisible() ? h : withTiming(h, { duration: OPEN_MS }));
    Keyboard.dismiss();
  };

  const panelStyle = useAnimatedStyle(() => ({ height: panel.get() }));

  return { open, toggle, close, panelHeight, panelStyle };
}

export type ChatKeyboard = ReturnType<typeof useChatKeyboard>;

export function ChatKeyboardView({
  style,
  children,
}: {
  style: object;
  children: ReactNode;
}) {
  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.flex, style]}>
      {children}
    </KeyboardAvoidingView>
  );
}

const Grid = memo(EmojiGrid);

export function EmojiPanel({
  kb,
  recent,
  onPick,
}: {
  kb: ChatKeyboard;
  recent: readonly string[];
  onPick: (emoji: string) => void;
}) {
  const { colors } = useTheme();
  // Keep the recent row still while the panel is open.
  const [shown, setShown] = useState({ open: kb.open, recent });
  if (shown.open !== kb.open) setShown({ open: kb.open, recent });
  // Stable pick handler so the grid doesn't re-render.
  const latest = useRef(onPick);
  useLayoutEffect(() => {
    latest.current = onPick;
  });
  const pick = useCallback((e: string) => latest.current(e), []);
  return (
    <Animated.View
      style={[
        styles.panel,
        { backgroundColor: colors['surface-1'] },
        kb.panelStyle,
      ]}
    >
      {kb.panelHeight > 0 && (
        <View style={{ height: kb.panelHeight }}>
          <Grid recent={shown.recent} onPick={pick} />
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  panel: { overflow: 'hidden' },
});

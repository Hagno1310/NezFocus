import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react';
import {
  BackHandler,
  Keyboard,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  KeyboardState,
  runOnJS,
  useAnimatedKeyboard,
  useAnimatedReaction,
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

// Moves the chat up with the keyboard and swaps the keyboard for the emoji panel.
export function useChatKeyboard(input: {
  current: { focus: () => void } | null;
}) {
  const keyboard = useAnimatedKeyboard();
  const gap = useSharedValue(0); // space between the chat and the screen bottom
  const panel = useSharedValue(0);
  const lastKeyboard = useSharedValue(0);
  const [open, setOpen] = useState(false);
  const [panelHeight, setPanelHeight] = useState(0);
  const root = useRef<ComponentRef<typeof View>>(null);
  const { height: screen } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();

  useEffect(() => setInputPanelOpen(open), [open]);
  useEffect(() => () => setInputPanelOpen(false), []);

  // Once the keyboard is up, remember its height and close the panel.
  useAnimatedReaction(
    () => keyboard.state.get(),
    (state) => {
      if (state !== KeyboardState.OPEN) return;
      lastKeyboard.set(keyboard.height.get());
      if (panel.get() > 0) {
        panel.set(0);
        runOnJS(setOpen)(false);
      }
    },
  );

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
    const h = Math.max(PANEL_MIN, lastKeyboard.get() - bottom);
    setPanelHeight(h);
    setOpen(true);
    // Keep the composer still while the keyboard slides away.
    panel.set(Keyboard.isVisible() ? h : withTiming(h, { duration: OPEN_MS }));
    Keyboard.dismiss();
  };

  const lift = useAnimatedStyle(() => ({
    paddingBottom: Math.max(0, keyboard.height.get() - gap.get() - panel.get()),
  }));
  const panelStyle = useAnimatedStyle(() => ({ height: panel.get() }));

  const measure = () =>
    root.current?.measureInWindow((_x, y, _w, h) => {
      gap.set(Math.max(0, screen - (y + h)));
    });

  return { open, toggle, close, panelHeight, panelStyle, lift, root, measure };
}

export type ChatKeyboard = ReturnType<typeof useChatKeyboard>;

export function ChatKeyboardView({
  kb,
  style,
  children,
}: {
  kb: ChatKeyboard;
  style: object;
  children: ReactNode;
}) {
  return (
    <Animated.View
      ref={kb.root}
      onLayout={kb.measure}
      style={[styles.flex, style, kb.lift]}
    >
      {children}
    </Animated.View>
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

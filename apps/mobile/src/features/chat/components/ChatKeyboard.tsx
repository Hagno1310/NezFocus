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

// The chat lifts with the keyboard frame by frame (KeyboardAvoidingView on Android only
// pads once the keyboard is up, so the composer jumped), and the Composer's ☺ opens
// C-25 `inline` in the keyboard's place: picks go into the text and the panel stays.
export function useChatKeyboard(input: {
  current: { focus: () => void } | null;
}) {
  const keyboard = useAnimatedKeyboard();
  const gap = useSharedValue(0); // the chat's bottom edge → the screen's bottom edge
  const panel = useSharedValue(0);
  const lastKeyboard = useSharedValue(0); // as reported, the system bar included
  const [open, setOpen] = useState(false);
  const [panelHeight, setPanelHeight] = useState(0);
  const root = useRef<ComponentRef<typeof View>>(null);
  const { height: screen } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();

  useEffect(() => setInputPanelOpen(open), [open]);
  useEffect(() => () => setInputPanelOpen(false), []);

  // Keyboard fully up: remember its height for the panel, and the panel gives way to it
  // in the same frame (the keyboard already covers it).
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
    // The TabBar steps aside for the panel too, so the chat then ends at the system bar.
    const h = Math.max(PANEL_MIN, lastKeyboard.get() - bottom);
    setPanelHeight(h);
    setOpen(true);
    // Keyboard up: it slides down behind a panel of its own height, nothing moves.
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
  // The recent row is frozen while the panel is open, or it would move under the finger.
  const [shown, setShown] = useState({ open: kb.open, recent });
  if (shown.open !== kb.open) setShown({ open: kb.open, recent });
  // A pick does not re-render the grid: the latest handler is read through a ref.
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

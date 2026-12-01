import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { StyleSheet, useColorScheme, View } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { darkColors, lightColors, motion } from '../theme';

// Called at import so the native splash waits for <Splash> to take over.
void SplashScreen.preventAutoHideAsync().catch(() => undefined);

// Keep in sync with app.config.ts › expo-splash-screen imageWidth: the native splash draws the
// 288dp canvas into Android 12's 240dp icon slot, so the N there is imageWidth × 240/288 tall.
export const SPLASH_LOGO_HEIGHT = 64;

// DESIGN.md › Logo: Runtime's ChestLogo, two halves rotated 180° meeting at the centre.
const PIECES = [
  {
    d: 'M-17,-4 L-10,-12 L0,0 L-14,18 L-17,16 Z',
    dir: [-1, 0.3],
  },
  {
    d: 'M17,4 L10,12 L0,0 L14,-18 L17,-16 Z',
    dir: [1, -0.3],
  },
] as const;
const SPLIT = 0.35; // of the logo height, how far each half travels on the way out

const exit = Easing.in(Easing.ease);

// Signed in, the splash waits for the first chat's messages so the app opens filled, at most
// HOLD_MS after the first screen mounts (offline, no cache, no chat open).
const HOLD_MS = 4000;
const splashHold = createStore(() => ({ content: false }));
export const contentShown = () => {
  if (!splashHold.getState().content) splashHold.setState({ content: true });
};

function Piece({
  d,
  dir,
  progress,
}: (typeof PIECES)[number] & { progress: { value: number } }) {
  const style = useAnimatedStyle(() => {
    const t = progress.value * SPLIT * SPLASH_LOGO_HEIGHT;
    return {
      transform: [{ translateX: dir[0] * t }, { translateY: dir[1] * t }],
    };
  });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <Svg width="100%" height="100%" viewBox="-17 -18 34 36">
        <Path d={d} fill={lightColors['brand-primary']} />
      </Svg>
    </Animated.View>
  );
}

// Same frame as the native splash, then the N parts and the backdrop fades to the app.
export function Splash({
  mounted,
  signedIn,
}: {
  mounted: boolean;
  signedIn: boolean;
}) {
  const content = useStore(splashHold, (x) => x.content);
  const [late, setLate] = useState(false);
  useEffect(() => {
    if (!mounted) return;
    const id = setTimeout(() => setLate(true), HOLD_MS);
    return () => clearTimeout(id);
  }, [mounted]);
  const ready = mounted && (!signedIn || content || late);
  // The native splash follows the system theme, not the in-app preference.
  const bg = useColorScheme() === 'dark' ? darkColors.bg : lightColors.bg;
  const reduced = useReducedMotion();
  const [gone, setGone] = useState(false);
  const split = useSharedValue(0);
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (!ready) return;
    // DESIGN.md › Motion: Reduce motion = 200ms crossfade, nothing moves.
    if (!reduced)
      split.set(
        withTiming(1, {
          duration: motion.medium,
          easing: exit,
          reduceMotion: ReduceMotion.Never,
        }),
      );
    opacity.set(
      withDelay(
        reduced ? 0 : motion.micro,
        withTiming(
          0,
          {
            duration: motion.short,
            easing: exit,
            reduceMotion: ReduceMotion.Never,
          },
          (done) => done && runOnJS(setGone)(true),
        ),
      ),
    );
  }, [ready, reduced, split, opacity]);

  const fade = useAnimatedStyle(() => ({ opacity: opacity.value }));
  if (gone) return null;
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        styles.center,
        { backgroundColor: bg },
        fade,
      ]}
      onLayout={() => void SplashScreen.hideAsync().catch(() => undefined)}
    >
      <View style={styles.logo}>
        {PIECES.map((p) => (
          <Piece key={p.d} {...p} progress={split} />
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  logo: { width: (SPLASH_LOGO_HEIGHT * 34) / 36, height: SPLASH_LOGO_HEIGHT },
});

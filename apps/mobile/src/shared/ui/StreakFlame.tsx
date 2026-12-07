import { useId } from 'react';
import Animated, {
  useAnimatedProps,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import { flameLevel } from '../../domain/study/stats';
import { useTheme } from '../theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// Per level (DESIGN.md › Colors › Lửa chuỗi): glow, body base → tip, middle, core. Orange
// 1–6 days, red-pink 7–29, purple 30–99, blue from 100: hotter as the streak grows.
// Saturated and the same in both themes: a flame, not a theme colour.
const LEVELS = [
  null,
  {
    glow: '#FF6A00',
    body: ['#FF8A00', '#FF2E00'],
    mid: '#FFB300',
    core: '#FFF4C4',
  },
  {
    glow: '#FF2D6F',
    body: ['#FF4D3D', '#E8005A'],
    mid: '#FF8A3D',
    core: '#FFF0D0',
  },
  {
    glow: '#9B4DFF',
    body: ['#D64DFF', '#6A2FFF'],
    mid: '#FF6FD8',
    core: '#FFE8FA',
  },
  {
    glow: '#1E90FF',
    body: ['#00C2FF', '#2F4BFF'],
    mid: '#6FE7FF',
    core: '#F0FEFF',
  },
] as const;

const CX = 12;
const BASE = 22;

// A flame outline: base at (CX, BASE), `w` wide, `h` tall, tip moved sideways by `tx`.
function flame(w: number, h: number, tx: number) {
  'worklet';
  const tipX = CX + tx;
  const tipY = BASE - h;
  const r = CX + w / 2;
  const l = CX - w / 2;
  const sideY = BASE - w / 2;
  return (
    `M${tipX} ${tipY}` +
    `C${tipX + w * 0.12} ${tipY + h * 0.35} ${r + w * 0.04} ${sideY - h * 0.25} ${r} ${sideY}` +
    `C${r} ${BASE - w * 0.16} ${CX + w * 0.3} ${BASE} ${CX} ${BASE}` +
    `C${CX - w * 0.3} ${BASE} ${l} ${BASE - w * 0.16} ${l} ${sideY}` +
    `C${l - w * 0.03} ${sideY - h * 0.3} ${tipX - w * 0.28} ${tipY + h * 0.4} ${tipX} ${tipY}Z`
  );
}

// Uneven waves (periods that never line up) read as fire, not as a metronome.
function wobble(t: number, a: number, b: number) {
  'worklet';
  return Math.sin(t * a) * 0.6 + Math.sin(t * b + 1.3) * 0.4;
}

// An ember: rises from the tip, drifts, shrinks and fades; `phase` staggers the three.
function useEmber(time: SharedValue<number>, phase: number) {
  return useAnimatedProps(() => {
    const t = time.get();
    const p = (t * 0.8 + phase) % 1;
    return {
      cy: 8 - p * 8,
      cx: CX + Math.sin((t + phase * 7) * 3) * 2.2,
      r: 0.9 * (1 - p * 0.6),
      opacity: p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85,
    };
  });
}

// The streak flame (chốt 07/12/2026): a living flame while the streak runs (tongues that
// lick, a breathing glow, embers that rise and fade), its colour set by the level; a
// still frame under Reduce motion; a grey, still flame at 0.
export function StreakFlame({
  size = 16,
  streak,
}: {
  size?: number;
  streak: number;
}) {
  const { colors } = useTheme();
  const palette = LEVELS[flameLevel(streak)];
  const reduced = useReducedMotion();
  const id = useId();
  const time = useSharedValue(0);

  useFrameCallback((frame) => {
    time.set(frame.timeSinceFirstFrame / 1000);
  }, !!palette && !reduced);

  const body = useAnimatedProps(() => {
    const t = time.get();
    return {
      d: flame(
        11 + wobble(t, 3.1, 5.3) * 0.6,
        17 + wobble(t, 4.3, 7.1) * 1.6,
        wobble(t, 2.3, 3.9) * 1.6,
      ),
    };
  });
  const mid = useAnimatedProps(() => {
    const t = time.get() + 0.4;
    return {
      d: flame(
        7.5 + wobble(t, 3.7, 6.1) * 0.5,
        11.5 + wobble(t, 5.2, 8.3) * 1.4,
        wobble(t, 2.9, 4.7) * 1.3,
      ),
    };
  });
  const core = useAnimatedProps(() => {
    const t = time.get() + 0.9;
    return {
      d: flame(
        4.2 + wobble(t, 4.1, 6.7) * 0.3,
        6.5 + wobble(t, 6.3, 9.1) * 0.9,
        wobble(t, 3.3, 5.9) * 0.7,
      ),
    };
  });
  const glow = useAnimatedProps(() => ({
    r: 10 + wobble(time.get(), 2.7, 4.1) * 0.8,
  }));
  const e0 = useEmber(time, 0);
  const e1 = useEmber(time, 0.37);
  const e2 = useEmber(time, 0.71);

  if (!palette)
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d={flame(11, 17, 0)} fill={colors['text-tertiary']} />
      </Svg>
    );

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      accessible={false}
      importantForAccessibility="no"
    >
      <Defs>
        <RadialGradient id={`${id}g`} cx="50%" cy="60%" r="50%">
          <Stop offset="0" stopColor={palette.glow} stopOpacity={0.45} />
          <Stop offset="1" stopColor={palette.glow} stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id={`${id}b`} x1="0" y1="1" x2="0" y2="0">
          <Stop offset="0" stopColor={palette.body[0]} />
          <Stop offset="1" stopColor={palette.body[1]} />
        </LinearGradient>
      </Defs>
      <AnimatedCircle
        cx={CX}
        cy={15}
        r={10}
        fill={`url(#${id}g)`}
        animatedProps={glow}
      />
      <AnimatedPath
        d={flame(11, 17, 0)}
        fill={`url(#${id}b)`}
        animatedProps={body}
      />
      <AnimatedPath
        d={flame(7.5, 11.5, 0)}
        fill={palette.mid}
        animatedProps={mid}
      />
      <AnimatedPath
        d={flame(4.2, 6.5, 0)}
        fill={palette.core}
        animatedProps={core}
      />
      {!reduced &&
        [e0, e1, e2].map((props, i) => (
          <AnimatedCircle
            key={i}
            cx={CX}
            cy={6}
            r={0.9}
            fill={palette.mid}
            animatedProps={props}
          />
        ))}
    </Svg>
  );
}

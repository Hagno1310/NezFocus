import type { FocusPhase } from '@nezfocus/shared';
import { Coffee, LampDesk, Pause } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  LayoutAnimationConfig,
  useReducedMotion,
} from 'react-native-reanimated';
import Svg, { Circle, G } from 'react-native-svg';
import {
  fontScale,
  radius,
  size,
  space,
  useTheme,
  type ColorToken,
} from '../theme';
import { Moon, Icon, type IconComponent } from './Icon';
import { arcDash, clockText } from './logic';
import { Text } from './Text';
import { fadeOut, phaseLabelIn } from './transitions';

// Pause and the Solo wait are not phases: they keep the phase colour and stroke (C-06).
export type PhaseState = 'running' | 'paused' | 'waiting';

export const phaseColor: Record<FocusPhase, ColorToken> = {
  focus: 'phase-focus',
  short_break: 'phase-short',
  long_break: 'phase-long',
};

export const phaseRoomColor: Record<FocusPhase, ColorToken> = {
  focus: 'phase-focus-room',
  short_break: 'phase-short-room',
  long_break: 'phase-long-room',
};

export const phaseIcon: Record<FocusPhase, IconComponent> = {
  focus: LampDesk,
  short_break: Coffee,
  long_break: Moon,
};

// C-16. `time` is the number in Unbounded; `unit` ("phút") goes back to the label's font
// (board PB label · PB time · PB unit; DESIGN.md › Typography).
export function PhaseBadge({
  phase,
  state = 'running',
  size: s,
  label,
  time,
  unit,
}: {
  phase: FocusPhase;
  state?: PhaseState;
  size: 'S' | 'M';
  label: string;
  time?: string;
  unit?: string;
}) {
  const color: ColorToken =
    state === 'paused' ? 'text-secondary' : phaseColor[phase];
  const icon =
    state === 'paused'
      ? Pause
      : state === 'waiting'
        ? Coffee
        : phaseIcon[phase];
  return (
    <View style={styles.badge}>
      <Icon as={icon} size={s === 'S' ? 'xs' : 'base'} color={color} />
      {/* One line of nested text: separate shrinking pieces cut "Tập trung · c… 24 ph…" in the
          drawer though the row had room (thử máy 22/12/2026). C-05 keeps the whole phase label;
          a 360 dp drawer is ~12 dp short of it, so S shrinks a little instead of cutting (#295). */}
      <Text
        variant={s === 'S' ? 'label' : 'body'}
        weight="600"
        color={color}
        numberOfLines={1}
        adjustsFontSizeToFit={s === 'S'}
        minimumFontScale={0.85}
        style={styles.shrink}
      >
        {label}
        {time && ' '}
        {time && (
          <Text variant="numeric-inline" color={color}>
            {time}
          </Text>
        )}
        {unit && ` ${unit}`}
      </Text>
    </View>
  );
}

// Board C-06 (FocusTimer/focus, /short, /long): ring 280, band = 7% of the radius.
export const RING = 280;
const MID = RING / 2;
const BAND = MID * 0.07;
// Short break: 30 dashes of 6.6° every 12°, each one coloured whole as the break goes on.
const DASHES = 30;
const DASH_TURN = 6.6 / 360;
// Long break, "vòng đôi": two thin rings (outer 280, inner 252), band 3.5% of each radius.
const DOUBLE = [MID, 126].map((outer) => ({
  r: outer - outer * 0.0175,
  w: outer * 0.035,
}));

// `from`/`to`: the coloured share of the turn, clockwise from 12 o'clock.
export function Ring({
  phase,
  from,
  to,
}: {
  phase: FocusPhase;
  from: number;
  to: number;
}) {
  const { colors } = useTheme();
  const color = colors[phaseColor[phase]];
  // SVG circles start at 3 o'clock; C-06 anchors the arc at 12 o'clock.
  const circle = (r: number, w: number, stroke: string, dash: number[]) => (
    <Circle
      key={`${r}-${dash[1]}-${stroke}`}
      cx={MID}
      cy={MID}
      r={r}
      strokeWidth={w}
      fill="none"
      stroke={stroke}
      strokeDasharray={dash}
      transform={`rotate(-90 ${MID} ${MID})`}
    />
  );
  const span = (r: number, w: number, stroke: string, a: number, b: number) => {
    const c = 2 * Math.PI * r;
    return circle(r, w, stroke, arcDash(c, a * c, b * c));
  };

  if (phase === 'short_break') {
    const r = MID - BAND / 2;
    const [k0, k1] = [Math.round(from * DASHES), Math.round(to * DASHES)];
    return (
      <Svg width={RING} height={RING} style={StyleSheet.absoluteFill}>
        {Array.from({ length: DASHES }, (_, i) =>
          span(
            r,
            BAND,
            i >= k0 && i < k1 ? color : colors.border,
            i / DASHES,
            i / DASHES + DASH_TURN,
          ),
        )}
      </Svg>
    );
  }
  const rings =
    phase === 'long_break' ? DOUBLE : [{ r: MID - BAND / 2, w: BAND }];
  return (
    <Svg width={RING} height={RING} style={StyleSheet.absoluteFill}>
      {rings.map(({ r, w }) => (
        <G key={r}>
          {span(r, w, colors.border, 0, 1)}
          {span(r, w, color, from, to)}
        </G>
      ))}
    </Svg>
  );
}

// Only a phase change moves the label: not the first paint, pause / resume, or leaving the ring.
function PhaseLabel({
  phase,
  state,
  label,
}: {
  phase: FocusPhase;
  state: PhaseState;
  label: string;
}) {
  const reduced = useReducedMotion();
  return (
    <LayoutAnimationConfig skipEntering skipExiting>
      <Animated.View
        key={phase}
        entering={phaseLabelIn(reduced)}
        exiting={fadeOut}
      >
        <PhaseBadge phase={phase} state={state} size="M" label={label} />
      </Animated.View>
    </LayoutAnimationConfig>
  );
}

// C-06 · ring. `left`/`total` drive the arc: focus empties clockwise, a break fills clockwise.
export function FocusTimer({
  phase,
  state,
  leftMs,
  totalMs,
  label,
  lines,
  long,
  accessibilityLabel,
  mascot,
  muted = false,
  minutesText,
}: {
  phase: FocusPhase;
  state: PhaseState;
  leftMs: number;
  totalMs: number;
  label: string;
  lines: string[];
  long: boolean;
  accessibilityLabel: string;
  mascot?: ReactNode;
  muted?: boolean; // C-06 `syncing`: the number in text-tertiary
  // C-06 `other-session`: "còn 18 phút" in title-1 instead of a clock.
  minutesText?: string;
}) {
  const share = totalMs > 0 ? Math.min(1, leftMs / totalMs) : 0;
  // C-06: a break fills up and ends full, so the Solo wait after it shows a full ring.
  const [from, to] =
    state === 'waiting'
      ? [0, 1]
      : phase === 'focus'
        ? [1 - share, 1]
        : [0, 1 - share];
  return (
    <View
      accessible
      accessibilityRole="timer"
      accessibilityLabel={accessibilityLabel}
      style={styles.ring}
    >
      <Ring phase={phase} from={from} to={to} />
      <View>
        {/* Off the column, so the clock stays at the centre with or without it. */}
        {mascot && <View style={styles.mascot}>{mascot}</View>}
        <PhaseLabel phase={phase} state={state} label={label} />
      </View>
      {minutesText ? (
        <Text variant="title-1">{minutesText}</Text>
      ) : (
        <Text
          variant={long ? 'timer-long' : 'timer'}
          color={muted ? 'text-tertiary' : 'text-primary'}
        >
          {clockText(leftMs)}
        </Text>
      )}
      {lines.map((line) => (
        <Text
          key={line}
          variant="label"
          color="text-secondary"
          numberOfLines={2}
          maxFontSizeMultiplier={fontScale.narrowLabel}
          style={styles.line}
        >
          {line}
        </Text>
      ))}
    </View>
  );
}

// C-06 `compact` (Lưới): no ring, PhaseBadge · M and the number in `stat`, a line under them.
export function FocusTimerCompact({
  phase,
  state,
  leftMs,
  label,
  line,
  muted = false,
  accessibilityLabel,
}: {
  phase: FocusPhase;
  state: PhaseState;
  leftMs: number;
  label: string;
  line: string;
  muted?: boolean;
  accessibilityLabel: string;
}) {
  return (
    <View
      accessible
      accessibilityRole="timer"
      accessibilityLabel={accessibilityLabel}
      style={styles.compact}
    >
      <View style={styles.compactRow}>
        <PhaseLabel phase={phase} state={state} label={label} />
        <Text variant="stat" color={muted ? 'text-tertiary' : 'text-primary'}>
          {clockText(leftMs)}
        </Text>
      </View>
      <Text
        variant="label"
        color="text-secondary"
        numberOfLines={2}
        maxFontSizeMultiplier={fontScale.narrowLabel}
      >
        {line}
      </Text>
    </View>
  );
}

// C-17 states: `on` fills surface-3; `no-permission` dims the icon; `mod-muted` dims icon and
// label on surface-3 and cannot be pressed.
export type RoomControlState = 'off' | 'on' | 'no-permission' | 'mod-muted';

// C-17: round control, never a phase or primary colour. `main` = the 64 one (Tạm dừng / Tiếp tục).
export function RoomControl({
  icon,
  label,
  main = false,
  state = 'off',
  narrow = false,
  slim,
  mainRow = false,
  tone,
  onPress,
}: {
  icon: IconComponent;
  label: string;
  main?: boolean;
  // S-CALL-01/02: Kết thúc / Từ chối `danger`, Nghe / Gọi lại `success` — the only coloured ones.
  tone?: 'danger' | 'success';
  state?: RoomControlState;
  // Room preview row (CR-22 #4, board C-17): Mic · Camera as wide as their discs, 8 apart.
  narrow?: boolean;
  // S-ROOM-02 `focus-host · 360`: the row's width split evenly, labels up to 2 lines. A number,
  // not flex: on the phone flex left Mic · Camera · Rời phòng at 80 and pushed Rời phòng off
  // screen (thử máy 21/12/2026).
  slim?: number;
  // Shares a row with a `main` 64 disc: sits in a 64 slot so all labels line up.
  mainRow?: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const diameter = main ? size.controlMain : size.control;
  const filled = state === 'on' || state === 'mod-muted';
  const dim = state === 'no-permission' || state === 'mod-muted';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{
        disabled: state === 'mod-muted',
        ...(state === 'on' || state === 'off'
          ? { selected: state === 'on' }
          : {}),
      }}
      disabled={state === 'mod-muted'}
      onPress={onPress}
      style={[
        styles.control,
        narrow && { width: size.control },
        slim !== undefined && { width: slim },
      ]}
    >
      {({ pressed }) => (
        <>
          {/* Discs sit in a 64 slot so the 56 and the main 64 share one label line. */}
          <View
            style={(main || slim !== undefined || mainRow) && styles.discSlot}
          >
            <View
              style={[
                styles.controlDisc,
                {
                  width: diameter,
                  height: diameter,
                  backgroundColor: tone
                    ? colors[tone]
                    : main
                      ? colors['text-primary']
                      : colors[filled ? 'surface-3' : 'surface-2'],
                  borderColor: tone
                    ? colors[tone]
                    : main
                      ? colors['text-primary']
                      : colors.border,
                },
                pressed && styles.pressed,
              ]}
            >
              <Icon
                as={icon}
                size="xl"
                color={
                  main || tone ? 'bg' : dim ? 'text-tertiary' : 'text-primary'
                }
              />
            </View>
          </View>
          <Text
            variant="label"
            color={state === 'mod-muted' ? 'text-tertiary' : 'text-secondary'}
            numberOfLines={2}
            maxFontSizeMultiplier={fontScale.narrowLabel}
            style={styles.line}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

// C-08: sits right on top of the TabBar; tapping the text reopens the session.
export function MiniPlayer({
  icon,
  title,
  line,
  actions,
  onOpen,
}: {
  icon: ReactNode;
  title: string;
  line: ReactNode;
  actions: ReactNode;
  onOpen: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.mini,
        { backgroundColor: colors['surface-2'], borderTopColor: colors.border },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        onPress={onOpen}
        style={({ pressed }) => [
          styles.miniText,
          pressed && { backgroundColor: colors['overlay-pressed'] },
        ]}
      >
        {icon}
        <View style={styles.flex}>
          <Text variant="body" weight="600" numberOfLines={1}>
            {title}
          </Text>
          {line}
        </View>
      </Pressable>
      {actions}
    </View>
  );
}

const styles = StyleSheet.create({
  // Cut inside the parent, never past its edge (04 › large-text).
  shrink: { flexShrink: 1 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: size.iconGap,
    flexShrink: 1,
  },
  mascot: { position: 'absolute', bottom: '100%', alignSelf: 'center' },
  ring: {
    width: RING,
    height: RING,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[1],
  },
  line: { textAlign: 'center', maxWidth: 236 }, // board: FT cycle width
  compact: { gap: space[1] },
  compactRow: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  control: {
    alignItems: 'center',
    gap: space[1],
    width: size.controlMain + space[3],
  },
  controlDisc: {
    borderRadius: radius.full,
    borderWidth: size.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { transform: [{ scale: 0.96 }] },
  discSlot: { height: size.controlMain, justifyContent: 'center' },
  mini: {
    height: size.miniPlayer,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: size.hairline,
    paddingHorizontal: space[3],
    gap: space[2],
  },
  miniText: {
    flex: 1,
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2] + space[1],
  },
  flex: { flex: 1 },
});

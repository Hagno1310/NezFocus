import { useEffect } from 'react';
import { usePanGesture } from 'react-native-gesture-handler';
import {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import {
  cornerSpot,
  nearestCorner,
  type Corner,
} from '../../../domain/calls/floatingTile';
import { motion, snapSpring, space } from '../../../shared/theme';

type Size = { width: number; height: number };
type Bounds = { width: number; edge: number; top: number; bottom: number };

// DESIGN.md › Motion › snap; Giảm chuyển động: straight into the corner.
const snap = (to: number, velocity: number) => {
  'worklet';
  return withSpring(to, {
    ...snapSpring,
    velocity,
    overshootClamping: true, // "không nảy": a hard fling must not carry it past the corner
    reduceMotion: ReduceMotion.System,
  });
};

// A tile dragged around the screen that, let go, glides on with the hand into the corner of the
// quarter its centre is in (spec 09: ô nổi `minimized-video`, ô camera của mình `in-call-video`).
export function useCornerDrag({
  tile,
  bounds,
  area,
  corner,
  onCorner,
}: {
  tile: Size;
  bounds: Bounds;
  area: Size;
  corner: Corner | null;
  onCorner: (c: Corner) => void;
}) {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const from = useSharedValue({ x: 0, y: 0 });
  // Where the tile is heading, so the corner state catching up does not restart the spring.
  const target = useSharedValue<{ x: number; y: number } | null>(null);
  const { width, edge, top, bottom } = bounds;

  useEffect(() => {
    if (!corner) return;
    const p = cornerSpot(corner, tile, bounds);
    const was = target.get();
    if (was && was.x === p.x && was.y === p.y) return;
    target.set(p);
    if (!was) {
      x.set(p.x);
      y.set(p.y);
      return;
    }
    // Not dragged ("Đổi góc", bounds moving): DESIGN.md › Motion keeps `snap` for a drop only.
    x.set(withTiming(p.x, { duration: motion.short }));
    y.set(withTiming(p.y, { duration: motion.short }));
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- shared values are stable
  }, [corner, width, edge, top, bottom, tile.width, tile.height]);

  const pan = usePanGesture({
    activeOffsetX: [-space[2], space[2]],
    activeOffsetY: [-space[2], space[2]],
    onActivate: () => {
      'worklet';
      from.set({ x: x.get(), y: y.get() });
    },
    onUpdate: (e) => {
      'worklet';
      x.set(from.get().x + e.translationX);
      y.set(from.get().y + e.translationY);
    },
    onDeactivate: (e) => {
      'worklet';
      const c = nearestCorner(
        { x: x.get() + tile.width / 2, y: y.get() + tile.height / 2 },
        area,
      );
      const p = cornerSpot(c, tile, bounds);
      target.set(p);
      x.set(snap(p.x, e.velocityX));
      y.set(snap(p.y, e.velocityY));
      scheduleOnRN(onCorner, c);
    },
  });
  const placed = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }],
  }));
  return { pan, placed };
}

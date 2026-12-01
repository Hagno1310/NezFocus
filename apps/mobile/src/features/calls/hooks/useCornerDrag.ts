import { useEffect } from 'react';
import { usePanGesture } from 'react-native-gesture-handler';
import {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import {
  cornerSpot,
  nearestCorner,
  type Corner,
} from '../../../domain/calls/floatingTile';
import { motion, space } from '../../../shared/theme';

type Size = { width: number; height: number };

// A tile dragged around the screen that, let go, goes to the corner of the quarter its centre is
// in (spec 09: ô nổi `minimized-video`, ô camera của mình `in-call-video`).
export function useCornerDrag({
  tile,
  bounds,
  area,
  corner,
  onCorner,
}: {
  tile: Size;
  bounds: { width: number; edge: number; top: number; bottom: number };
  area: Size;
  corner: Corner | null;
  onCorner: (c: Corner) => void;
}) {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const from = useSharedValue({ x: 0, y: 0 });
  const { width, edge, top, bottom } = bounds;
  useEffect(() => {
    if (!corner) return;
    const p = cornerSpot(corner, tile, { width, edge, top, bottom });
    x.set(withTiming(p.x, { duration: motion.short }));
    y.set(withTiming(p.y, { duration: motion.short }));
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- shared values are stable
  }, [corner, width, edge, top, bottom, tile.width, tile.height]);

  const drop = (cx: number, cy: number) =>
    onCorner(nearestCorner({ x: cx, y: cy }, area));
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
    onDeactivate: () => {
      'worklet';
      scheduleOnRN(drop, x.get() + tile.width / 2, y.get() + tile.height / 2);
    },
  });
  const placed = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }],
  }));
  return { pan, placed };
}

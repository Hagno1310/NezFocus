import {
  Easing,
  FadeIn,
  FadeOut,
  Keyframe,
  ReduceMotion,
  withTiming,
  type EntryAnimationsValues,
  type ExitAnimationsValues,
} from 'react-native-reanimated';
import { motion } from '../theme';

// DESIGN.md › Motion: enter ease-out, exit ease-in; Reduce motion = 200 ms crossfade, never nothing.
export const exitMs = motion.short;

const enter = Easing.out(Easing.ease);
const exit = Easing.in(Easing.ease);

export const fadeIn = FadeIn.duration(motion.short)
  .easing(enter)
  .reduceMotion(ReduceMotion.Never);
export const fadeOut = FadeOut.duration(exitMs)
  .easing(exit)
  .reduceMotion(ReduceMotion.Never);

const slide = (toValue: number, duration: number, easing: typeof enter) => {
  'worklet';
  return withTiming(toValue, {
    duration,
    easing,
    reduceMotion: ReduceMotion.Never,
  });
};

// Moves by the sheet's own height: SlideInDown travels a whole screen (a short sheet stays out of
// view, then jumps in) and animates the layout instead of a transform.
const slideUp = (values: EntryAnimationsValues) => {
  'worklet';
  return {
    initialValues: { transform: [{ translateY: values.targetHeight }] },
    animations: {
      transform: [{ translateY: slide(0, motion.medium, enter) }],
    },
  };
};
const slideDown = (values: ExitAnimationsValues) => {
  'worklet';
  return {
    initialValues: { transform: [{ translateY: 0 }] },
    animations: {
      transform: [{ translateY: slide(values.currentHeight, exitMs, exit) }],
    },
  };
};

export const sheetEnter = (reduced: boolean) => (reduced ? fadeIn : slideUp);

// A sheet dragged down fades out: sliding would first snap it back to its rest position.
export const sheetExit = (reduced: boolean, dragged: boolean) =>
  reduced || dragged ? fadeOut : slideDown;

// DESIGN.md › "Cả phòng thở ra": the new phase's label slides up 8 as the old one fades.
export const phaseLabelIn = (reduced: boolean) =>
  reduced
    ? fadeIn
    : new Keyframe({
        0: { opacity: 0, transform: [{ translateY: 8 }] },
        100: { opacity: 1, transform: [{ translateY: 0 }], easing: enter },
      }).duration(motion.medium);

// S-HOME-10 (chốt 25/11/2026): the lamp warms up after the sheet lands; the avatar settles in.
export const lampOn = FadeIn.duration(motion.medium)
  .delay(motion.short)
  .easing(enter)
  .reduceMotion(ReduceMotion.Never);
export const avatarIn = (reduced: boolean) =>
  reduced
    ? fadeIn
    : new Keyframe({
        0: { opacity: 0, transform: [{ scale: 0.9 }] },
        100: { opacity: 1, transform: [{ scale: 1 }], easing: enter },
      }).duration(motion.medium);

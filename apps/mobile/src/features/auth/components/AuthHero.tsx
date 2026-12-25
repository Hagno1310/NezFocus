import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { useKeyboardVisible } from '../../../shared/hooks/useKeyboardVisible';
import {
  fontScale as textScale,
  motion,
  size,
  space,
  useTheme,
} from '../../../shared/theme';
import { RING, Ring } from '../../../shared/ui/Focus';
import { Mascot, type MascotMood } from '../../../shared/ui/Mascot';
import { Avatar } from '../../../shared/ui/People';
import { Text } from '../../../shared/ui/Text';
import { PEOPLE } from '../people';

const AVATAR = size.avatar[3]; // 40
// A little above the middle, so the whole form fits a 360 × 760 phone.
const HEIGHT = AVATAR / 2 + RING / 2 - space[4];

// S-AUTH-02, S-AUTH-04: the upper half of the Welcome ring with three people and Runtime, then a
// greeting. It folds away while someone types, and is left out at 200% text.
export function AuthHero({
  mood,
  people,
  greeting,
}: {
  mood: MascotMood;
  people: [number, number, number]; // which of PEOPLE sit left, top and right
  greeting: string;
}) {
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  const typing = useKeyboardVisible();
  const fold = useAnimatedStyle(() => {
    const to = (v: number) =>
      withTiming(v, {
        duration: motion.short,
        reduceMotion: ReduceMotion.System,
      });
    return { height: to(typing ? 0 : HEIGHT), opacity: to(typing ? 0 : 1) };
  });
  if (fontScale >= textScale.large) return null;
  return (
    <View>
      <Animated.View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.clip, fold]}
      >
        <View style={styles.ring}>
          <Ring phase="focus" from={0} to={0.7} />
          {people.map((person, i) => {
            const { name, uri } = PEOPLE[person]!;
            const angle = ((i - 1) * Math.PI) / 3;
            const r = RING / 2;
            return (
              <View
                key={name}
                style={[
                  styles.seat,
                  {
                    left: r + r * Math.sin(angle) - AVATAR / 2,
                    top: r - r * Math.cos(angle) - AVATAR / 2,
                  },
                ]}
              >
                <Avatar name={name} uri={uri} size={AVATAR} />
              </View>
            );
          })}
        </View>
        <View style={styles.mascot}>
          <Mascot mood={mood} size={size.mascotEmptyCompact} wave />
        </View>
        <View style={[styles.ground, { backgroundColor: colors.border }]} />
      </Animated.View>
      <Text variant="title-1" accessibilityRole="header" style={styles.text}>
        {greeting}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden', alignItems: 'center' },
  ring: { width: RING, height: RING, marginTop: AVATAR / 2 },
  seat: { position: 'absolute' },
  mascot: { position: 'absolute', top: HEIGHT - size.mascotEmptyCompact },
  ground: {
    position: 'absolute',
    top: HEIGHT - size.hairline,
    left: 0,
    right: 0,
    height: size.hairline,
  },
  text: { textAlign: 'center', marginTop: size.iconGap },
});

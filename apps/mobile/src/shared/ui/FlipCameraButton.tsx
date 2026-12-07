import { RefreshCw } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Pressable } from 'react-native-gesture-handler';
import { radius, size, space, useTheme } from '../theme';
import { Icon } from './Icon';

const INSET = (size.touch - size.tileButton) / 2;

// Round "Đổi camera" button; `onTile` pins it to the top-left corner of a video tile.
export function FlipCameraButton({
  onPress,
  onTile = false,
}: {
  onPress: () => void;
  onTile?: boolean;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('call.flip')}
      onPress={onPress}
      style={[styles.touch, onTile && styles.onTile]}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.disc,
            { backgroundColor: colors[pressed ? 'surface-3' : 'scrim'] },
          ]}
        >
          <Icon as={RefreshCw} size="md" color="text-primary" />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  touch: {
    width: size.touch,
    height: size.touch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onTile: {
    position: 'absolute',
    left: space[1] - INSET,
    top: space[1] - INSET,
  },
  disc: {
    width: size.tileButton,
    height: size.tileButton,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

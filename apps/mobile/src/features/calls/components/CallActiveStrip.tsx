import { Phone } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { showCall } from '../../../domain/calls/callSession';
import { space, useTheme } from '../../../shared/theme';
import { Button } from '../../../shared/ui/Button';
import { Icon } from '../../../shared/ui/Icon';
import { Text } from '../../../shared/ui/Text';
import { useLiveCall } from '../hooks/useLiveCall';
import { useCallStatusText } from './callText';

// S-DM-02 `call-active`: in the call's own DM, this strip instead of MiniPlayer · call.
export function CallActiveStrip({ channelId }: { channelId: string }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const live = useLiveCall();
  const status = useCallStatusText(live);
  if (!live || live.call.channel_id !== channelId) return null;
  const clock = live.view.status.text
    ? status
    : t('call.ongoing', { clock: status });
  return (
    <View style={[styles.strip, { backgroundColor: colors['surface-2'] }]}>
      <Icon as={Phone} size="md" color="success" />
      <Text variant="label" style={styles.flex} numberOfLines={1}>
        {clock}
      </Text>
      <Button label={t('call.back')} size="S" onPress={() => showCall(true)} />
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingLeft: space[4],
    paddingRight: space[2],
    paddingVertical: space[1],
  },
  flex: { flex: 1 },
});

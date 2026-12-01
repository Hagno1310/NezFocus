import { Mic, MicOff, Phone, PhoneOff, Video } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { callSession } from '../../../data/calls';
import { showCall } from '../../../domain/calls/callSession';
import { radius, size, useTheme } from '../../../shared/theme';
import { IconButton } from '../../../shared/ui/Button';
import { MiniPlayer } from '../../../shared/ui/Focus';
import { Icon } from '../../../shared/ui/Icon';
import { Text } from '../../../shared/ui/Text';
import { useToastAnchor } from '../../../shared/ui/Toast';
import { useLiveCall } from '../hooks/useLiveCall';
import { useCallStatusText } from './callText';

// C-08 `call` (S-CALL-01 `minimized`): name · clock · Camera (only while mine is on; a tap
// turns it off, no Toast) · Mic · Kết thúc. Hidden in the call's own DM (`call-active` there).
export function CallMiniPlayer({ hidden }: { hidden: boolean }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const live = useLiveCall();
  const status = useCallStatusText(live);
  useToastAnchor(live && !hidden ? size.miniPlayer : 0);
  if (!live || hidden) return null;
  return (
    <MiniPlayer
      icon={<Icon as={Phone} size="xl" color="success" />}
      title={live.peer.name}
      line={
        <Text variant="label" color="text-secondary" numberOfLines={1}>
          {status}
        </Text>
      }
      onOpen={() => showCall(true)}
      actions={
        <>
          {live.local.camera && (
            <View style={[styles.on, { backgroundColor: colors['surface-3'] }]}>
              <IconButton
                icon={Video}
                label={t('call.cameraOff')}
                color="text-primary"
                onPress={() => void callSession.setCamera(false)}
              />
            </View>
          )}
          <IconButton
            icon={live.mic ? Mic : MicOff}
            label={t('call.mic')}
            onPress={() => void callSession.setMic(!live.mic)}
          />
          <IconButton
            icon={PhoneOff}
            label={t('call.end')}
            color="danger"
            onPress={() => void callSession.end()}
          />
        </>
      }
    />
  );
}

const styles = StyleSheet.create({ on: { borderRadius: radius.full } });

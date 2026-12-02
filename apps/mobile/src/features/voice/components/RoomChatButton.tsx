import { MessageSquare } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { IconButton } from '../../../shared/ui/Button';
import { Badge } from '../../../shared/ui/People';
import { useUnread } from '../../chat/hooks/useUnread';

// C-04 ô phải of the room header: 💬 + the chat's unread count (DEC-35: the only sign of a new
// message in the room, every phase). Always `Badge · count` red (S-HOME-08 › Chốt #1).
export function RoomChatButton({
  channelId,
  onPress,
}: {
  channelId: string;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const { count } = useUnread(channelId);
  return (
    <View>
      <IconButton
        icon={MessageSquare}
        label={count ? t('roomChat.openUnread', { count }) : t('roomChat.open')}
        onPress={onPress}
      />
      {count > 0 && (
        <View style={styles.badge} pointerEvents="none">
          <Badge count={count} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // Frame `CH chat badge`: x 26, y 6 on the 48 button.
  badge: { position: 'absolute', left: 26, top: 6 },
});

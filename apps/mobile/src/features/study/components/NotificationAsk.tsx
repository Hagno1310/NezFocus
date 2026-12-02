import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from 'zustand';
import type { NotificationAskKind } from '../../../domain/study/notificationAsk';
import { size, space, useTheme } from '../../../shared/theme';
import { Button } from '../../../shared/ui/Button';
import { Mascot } from '../../../shared/ui/Mascot';
import { Text } from '../../../shared/ui/Text';
import { notificationAsk } from '../notificationPermission';

const COPY = {
  'first-focus': ['study.alerts.askTitle', 'study.alerts.askBody'],
  'first-server': ['study.alerts.askServerTitle', 'study.alerts.askServerBody'],
} as const;

// S-ROOM-09: centred, not at the bottom (spec 03 › Chốt khi làm code, 29/11/2026).
export function NotificationAskView({
  kind,
  loading = false,
  onAnswer,
}: {
  kind: NotificationAskKind;
  loading?: boolean;
  onAnswer: (allow: boolean) => void;
}) {
  const { t } = useTranslation();
  const { top, bottom } = useSafeAreaInsets();
  const [title, body] = COPY[kind];
  return (
    <View style={[styles.screen, { paddingTop: top, paddingBottom: bottom }]}>
      <Mascot mood="neutral" size={size.mascotSummary} />
      <Text variant="title-1" style={styles.center} accessibilityRole="header">
        {t(title)}
      </Text>
      <Text color="text-secondary" style={styles.center}>
        {t(body)}
      </Text>
      <View style={styles.actions}>
        <Button
          size="L"
          fullWidth
          label={t('study.alerts.askAllow')}
          loading={loading}
          onPress={() => onAnswer(true)}
        />
        <Button
          variant="text"
          fullWidth
          label={t('study.alerts.askLater')}
          disabled={loading}
          onPress={() => onAnswer(false)}
        />
      </View>
    </View>
  );
}

// Full screen over the flow that asked: the frames have no tab bar.
export function NotificationAskHost() {
  const { colors } = useTheme();
  const { kind, answer } = useStore(notificationAsk.store);
  const [busy, setBusy] = useState(false);
  if (!kind || !answer) return null;
  const reply = (allow: boolean) => {
    if (busy) return; // Back while "Cho phép" waits on the system dialog
    setBusy(true);
    void answer(allow).finally(() => setBusy(false));
  };
  return (
    <Modal
      visible
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      // Back = "Để sau": the flow goes on without the system dialog.
      onRequestClose={() => reply(false)}
    >
      <View style={[styles.fill, { backgroundColor: colors.bg }]}>
        <NotificationAskView kind={kind} loading={busy} onAnswer={reply} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[3],
    padding: space[4],
  },
  center: { textAlign: 'center' },
  actions: { alignSelf: 'stretch', gap: space[2], marginTop: space[3] },
});

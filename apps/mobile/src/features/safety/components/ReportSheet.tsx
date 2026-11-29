import { REPORT_DESCRIPTION_MAX, REPORTS_PER_DAY } from '@nezfocus/shared';
import { CircleCheck, Info, Shield } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useStore } from 'zustand';
import { friendsStore } from '../../../domain/friends/friends';
import {
  reportCopy,
  reportFormView,
  reportReasons,
  sentAction,
  type NamedPerson,
  type ReportTarget,
} from '../../../domain/safety/reportForm';
import {
  closeReport,
  reportFormSheet,
} from '../../../domain/safety/reportFormSheet';
import { radius, space, useTheme } from '../../../shared/theme';
import { Icon } from '../../../shared/ui/Icon';
import { NoteLine } from '../../../shared/ui/NoteLine';
import { BottomSheet } from '../../../shared/ui/Overlay';
import { Avatar } from '../../../shared/ui/People';
import { RadioRow } from '../../../shared/ui/RadioRow';
import { Text } from '../../../shared/ui/Text';
import { TextField } from '../../../shared/ui/TextField';
import { BlockDialog } from '../../friends/components/BlockDialog';
import { avatarUri } from '../../me/avatarUri';
import { ServerIcon } from '../../servers/components/ServerIcon';
import { askToLeave } from '../../servers/components/LeaveServerDialogs';
import { useReportForm } from '../hooks/useReportForm';

// Mounted once above the tabs so "Chặn" / "Rời server" reuse the one block / leave dialog.
export function ReportSheetHost() {
  const target = useStore(reportFormSheet, (s) => s.target);
  const visible = useStore(reportFormSheet, (s) => s.visible);
  const opened = useStore(reportFormSheet, (s) => s.opened);
  const [blocking, setBlocking] = useState<NamedPerson | null>(null);
  return (
    <>
      {target && (
        <ReportSheet
          key={opened}
          target={target}
          visible={visible}
          onBlock={(user) => {
            closeReport();
            setBlocking(user);
          }}
          onLeave={(serverId) => {
            closeReport();
            askToLeave(serverId);
          }}
        />
      )}
      <BlockDialog user={blocking} onDismiss={() => setBlocking(null)} />
    </>
  );
}

function ReportSheet({
  target,
  visible,
  onBlock,
  onLeave,
}: {
  target: ReportTarget;
  visible: boolean;
  onBlock: (user: NamedPerson) => void;
  onLeave: (serverId: string) => void;
}) {
  const { t } = useTranslation();
  const { state, dispatch, submit } = useReportForm(target);
  const personId =
    target.type === 'message'
      ? target.author.id
      : target.type === 'user'
        ? target.user.id
        : null;
  const blocked = useStore(
    friendsStore,
    (s) => !!personId && s.byUser[personId]?.type === 'blocked',
  );

  if (state.status === 'sent') {
    const next = sentAction(target, blocked);
    return (
      <BottomSheet
        visible={visible}
        onDismiss={closeReport}
        action={
          next
            ? {
                variant: 'secondary',
                label:
                  next.kind === 'block'
                    ? t('reportForm.block', { name: next.user.name })
                    : t('reportForm.leave'),
                onPress: () =>
                  next.kind === 'block'
                    ? onBlock(next.user)
                    : onLeave(next.serverId),
              }
            : undefined
        }
        secondary={{ label: t('reportForm.done'), onPress: closeReport }}
      >
        {/* Frame `sent`: no title, the confirmation centred; nothing about who reviews it. */}
        <View style={styles.sent}>
          <Icon as={CircleCheck} size="status" color="success" />
          <Text variant="title-2" accessibilityRole="header">
            {t('reportForm.sentTitle')}
          </Text>
          <Text color="text-secondary" style={styles.center}>
            {t('reportForm.sentBody')}
          </Text>
        </View>
      </BottomSheet>
    );
  }

  const view = reportFormView(state);
  const copy = reportCopy(target);
  const message = view.message && {
    tone: view.message.tone,
    text: t(`reportForm.messages.${view.message.key}`, {
      limit: REPORTS_PER_DAY,
    }),
  };
  // Chốt 28/11/2026: `sending` locks the choices without a new look.
  const locked = view.locked ? 'none' : 'auto';
  return (
    <BottomSheet
      visible={visible}
      title={t(`reportForm.${copy.title.key}`, { name: copy.title.name })}
      onDismiss={closeReport}
      scrollHint
      tall
      error={message?.tone === 'error' ? message.text : null}
      notice={message?.tone === 'info' ? message.text : null}
      action={{
        label: t(`reportForm.${view.button.label}`),
        disabled: view.button.disabled,
        loading: view.button.loading,
        onPress: view.button.action === 'close' ? closeReport : submit,
      }}
    >
      <View style={styles.body} pointerEvents={locked} collapsable={false}>
        <Quote target={target} />
        {copy.hint && (
          <NoteLine
            icon={Info}
            text={t(`reportForm.${copy.hint.key}`, { name: copy.hint.name })}
          />
        )}
        <Text variant="label" weight="600" color="text-secondary">
          {t('reportForm.reasonsLabel')}
        </Text>
        <View accessibilityRole="radiogroup">
          {reportReasons(target.type).map((reason) => (
            <RadioRow
              key={reason}
              label={t(`reportForm.reasons.${reason}`)}
              selected={state.reason === reason}
              wrap
              onPress={() => dispatch({ type: 'pick', reason })}
            />
          ))}
        </View>
        <TextField
          label={t(
            view.descriptionRequired
              ? 'reportForm.descriptionRequired'
              : 'reportForm.descriptionOptional',
          )}
          placeholder={t('reportForm.placeholder')}
          value={state.description}
          onChangeText={(text) => dispatch({ type: 'type', text })}
          counterMax={REPORT_DESCRIPTION_MAX}
          maxLength={REPORT_DESCRIPTION_MAX}
          multiline
          minLines={3}
          error={
            view.descriptionError ? t('reportForm.descriptionMissing') : null
          }
        />
        <View style={styles.privacy}>
          <Icon as={Shield} size="xs" color="text-secondary" />
          <Text variant="label" color="text-secondary" style={styles.flex}>
            {t(`reportForm.${copy.privacy.key}`, { name: copy.privacy.name })}
          </Text>
        </View>
      </View>
    </BottomSheet>
  );
}

// The quote block (`surface-2`): what is reported, as it is on screen now.
function Quote({ target }: { target: ReportTarget }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const box = [styles.quote, { backgroundColor: colors['surface-2'] }];
  switch (target.type) {
    case 'message':
      return (
        <View style={box}>
          <View style={styles.head}>
            <Avatar
              name={target.author.name}
              uri={avatarUri(target.author.avatar, '128')}
              size={20}
            />
            <Text variant="label" weight="600" style={styles.shrink}>
              {target.author.name}
            </Text>
            <Text variant="label" color="text-tertiary">
              {target.time}
            </Text>
          </View>
          <Text numberOfLines={2}>{target.content}</Text>
        </View>
      );
    case 'user':
      return (
        <View style={[box, styles.card]}>
          <View style={styles.cardHead}>
            <Avatar
              name={target.user.name}
              uri={avatarUri(target.user.avatar, '128')}
              size={40}
            />
            <View style={styles.flex}>
              <Text weight="600" numberOfLines={1}>
                {target.user.name}
              </Text>
              {target.user.username && (
                <Text variant="label" color="text-tertiary" numberOfLines={1}>
                  {target.user.username}
                </Text>
              )}
            </View>
          </View>
          {target.user.bio && (
            <Text variant="body-sm" color="text-secondary" numberOfLines={2}>
              {target.user.bio}
            </Text>
          )}
        </View>
      );
    case 'server':
      return (
        <View style={[box, styles.cardHead]}>
          <ServerIcon server={target.server} size={40} fill="surface-3" />
          <View style={styles.flex}>
            <Text variant="headline" numberOfLines={1}>
              {target.server.name}
            </Text>
            <Text variant="label" color="text-secondary">
              {target.server.template === 'study_server'
                ? t('servers.drawer.subtitleStudy', {
                    count: target.server.member_count,
                  })
                : t('reportForm.serverLine', {
                    count: target.server.member_count,
                  })}
            </Text>
          </View>
        </View>
      );
  }
}

const styles = StyleSheet.create({
  body: { gap: space[2] },
  // Frame S-MOD-02: 12 inside, 4 between the head and the text.
  quote: {
    padding: space[3] - space[1],
    gap: space[1],
    borderRadius: radius.button,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  // Frames `target-user`, `target-server`: 8 between the head and the intro, 12 after the avatar.
  card: { gap: space[2] },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3] - space[1],
  },
  privacy: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  sent: { alignItems: 'center', gap: space[2], paddingTop: space[2] },
  center: { textAlign: 'center' },
  flex: { flex: 1 },
  shrink: { flexShrink: 1 },
});

import {
  INVITE_MAX_AGES,
  INVITE_MAX_USES,
  type InviteMaxAge,
  type InviteMaxUses,
} from '@nezfocus/shared';
import {
  Check,
  CircleAlert,
  Clock,
  Link2Off,
  WifiOff,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useStore } from 'zustand';
import {
  closeInviteSheet,
  inviteSheetStore,
} from '../../../domain/invites/inviteSheetStore';
import { displayLink } from '../../../domain/invites/inviteSheet';
import { radius, space, useTheme } from '../../../shared/theme';
import { Button } from '../../../shared/ui/Button';
import { Skeleton } from '../../../shared/ui/Feedback';
import { ChipGroup, FilterChip } from '../../../shared/ui/FilterChip';
import { Icon } from '../../../shared/ui/Icon';
import { MemberRow } from '../../../shared/ui/MemberRow';
import { BottomSheet, Dialog } from '../../../shared/ui/Overlay';
import { SettingsRow } from '../../../shared/ui/SettingsRow';
import { Text } from '../../../shared/ui/Text';
import { ToastCard } from '../../../shared/ui/Toast';
import { useInviteSheet } from '../hooks/useInviteSheet';

function TextAction({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      hitSlop={12}
      onPress={onPress}
    >
      <Text
        variant="label"
        weight="600"
        color={disabled ? 'text-tertiary' : 'primary'}
      >
        {label}
      </Text>
    </Pressable>
  );
}

// S-HOME-07 · Tạo & chia sẻ lời mời (spec 02). Mounted once in the Home tab.
export function InviteSheet() {
  const { serverId, open, opening } = useStore(inviteSheetStore);
  if (!serverId) return null;
  return <InviteSheetBody key={opening} serverId={serverId} visible={open} />;
}

function InviteSheetBody({
  serverId,
  visible,
}: {
  serverId: string;
  visible: boolean;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const sheet = useInviteSheet(serverId);
  const { state, settings, draft } = sheet;
  const [revoking, setRevoking] = useState(false);

  const usesText = (uses: number) =>
    uses ? t('invites.uses', { count: uses }) : t('invites.unlimitedUses');
  const settingsLine = t('invites.settingsLine', {
    age: t(`invites.ages.${settings.max_age}`),
    uses: usesText(settings.max_uses),
  });

  if (state === 'edit-settings')
    return (
      <BottomSheet
        visible={visible}
        title={t('invites.settingsTitle')}
        onBack={sheet.back}
        onDismiss={closeInviteSheet}
        action={{
          label: t('invites.newLink'),
          disabled: !sheet.online,
          onPress: () => sheet.newLink(draft),
        }}
      >
        <View style={styles.settings}>
          <Text variant="label" color="text-secondary">
            {t('invites.expiresAfter')}
          </Text>
          <ChipGroup>
            {INVITE_MAX_AGES.map((age: InviteMaxAge) => (
              <FilterChip
                key={age}
                label={t(`invites.ageChips.${age}`)}
                selected={draft.max_age === age}
                onPress={() => sheet.setDraft({ ...draft, max_age: age })}
              />
            ))}
          </ChipGroup>
          <Text variant="label" color="text-secondary">
            {t('invites.useCount')}
          </Text>
          <ChipGroup>
            {INVITE_MAX_USES.map((uses: InviteMaxUses) => (
              <FilterChip
                key={uses}
                label={uses ? String(uses) : t('invites.unlimited')}
                selected={draft.max_uses === uses}
                onPress={() => sheet.setDraft({ ...draft, max_uses: uses })}
              />
            ))}
          </ChipGroup>
          <Text variant="label" color="text-secondary">
            {t('invites.oldLinkNote')}
          </Text>
          {/* Away from the everyday actions, and asked first: a link already sent stops working. */}
          {sheet.invite && (
            <SettingsRow
              icon={Link2Off}
              label={t('invites.revokeCurrent')}
              danger
              disabled={!sheet.online || sheet.busy}
              onPress={() => setRevoking(true)}
            />
          )}
        </View>
        <Dialog
          visible={revoking}
          title={t('invites.revokeTitle')}
          body={t('servers.invites.revokeBody')}
          cancel={{
            label: t('servers.invites.cancel'),
            onPress: () => setRevoking(false),
          }}
          confirm={{
            label: t('invites.revoke'),
            variant: 'danger',
            loading: sheet.busy,
            onPress: () => void sheet.revoke().then(() => setRevoking(false)),
          }}
          onDismiss={() => setRevoking(false)}
        />
      </BottomSheet>
    );

  const ready = state === 'default' && !!sheet.url;
  const field = (() => {
    if (state === 'loading')
      return (
        <>
          <View style={styles.flex}>
            <Skeleton width="85%" height={12} round />
          </View>
          <TextAction label={t('invites.copy')} disabled onPress={() => {}} />
        </>
      );
    if (state === 'error')
      return (
        <>
          <Icon as={CircleAlert} size="base" color="danger" />
          <Text variant="body-sm" color="danger" style={styles.flex}>
            {t('invites.error')}
          </Text>
          <TextAction label={t('invites.retry')} onPress={sheet.retry} />
        </>
      );
    if (state === 'offline')
      return (
        <>
          <Icon as={WifiOff} size="base" color="text-secondary" />
          <Text variant="body-sm" color="text-secondary" style={styles.flex}>
            {t('invites.offline')}
          </Text>
        </>
      );
    if (state === 'revoked')
      return (
        <Text variant="body-sm" color="text-tertiary" style={styles.flex}>
          {t('invites.revoked')}
        </Text>
      );
    return (
      <>
        {/* Never cut the code: the scheme is already gone, shrink rather than wrap. */}
        <Text
          variant="mono"
          numberOfLines={1}
          adjustsFontSizeToFit
          style={styles.flex}
        >
          {displayLink(sheet.url!)}
        </Text>
        <TextAction label={t('invites.copy')} onPress={sheet.copy} />
      </>
    );
  })();

  return (
    <BottomSheet
      visible={visible}
      title={t('invites.sheetTitle', { server: sheet.serverName })}
      onDismiss={closeInviteSheet}
      above={
        sheet.copied ? (
          <ToastCard toast={{ message: t('invites.copied'), icon: Check }} />
        ) : undefined
      }
      action={
        state === 'revoked'
          ? {
              label: t('invites.newLink'),
              disabled: !sheet.online,
              onPress: () => sheet.newLink(),
            }
          : {
              label: t('invites.share'),
              disabled: !ready,
              onPress: sheet.share,
            }
      }
    >
      <View style={styles.body}>
        <View
          style={[
            styles.field,
            {
              backgroundColor: colors['surface-2'],
            },
          ]}
        >
          {field}
        </View>
        {(state === 'default' || state === 'error' || state === 'offline') && (
          <SettingsRow
            icon={Clock}
            label={t('invites.settingsRow')}
            description={settingsLine}
            onPress={sheet.edit}
          />
        )}
        {ready && sheet.friends.length > 0 && (
          <View>
            <Text variant="headline" accessibilityRole="header">
              {t('invites.friends')}
            </Text>
            <View style={styles.friends}>
              {sheet.friends.map((f) => {
                const name = f.display_name ?? f.username ?? '';
                const status = sheet.invited[f.id];
                return (
                  <MemberRow
                    key={f.id}
                    variant="username"
                    name={name}
                    username={f.username}
                    avatar={f.avatar?.['128']}
                    right={
                      <Button
                        size="S"
                        variant="secondary"
                        label={
                          status === 'sent'
                            ? t('invites.friendInvited')
                            : t('invites.invite')
                        }
                        accessibilityLabel={t(
                          status === 'sent'
                            ? 'invites.invitedName'
                            : 'invites.inviteName',
                          { name },
                        )}
                        loading={status === 'sending'}
                        disabled={status === 'sent' || !sheet.online}
                        onPress={() => void sheet.inviteFriend(f.id)}
                      />
                    }
                  />
                );
              })}
            </View>
          </View>
        )}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { gap: space[3], paddingBottom: space[2] },
  field: {
    minHeight: 48,
    borderRadius: radius.button,
    paddingHorizontal: space[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  friends: { marginHorizontal: -space[3] }, // MemberRow brings its own side padding
  settings: { gap: space[3], paddingBottom: space[2] },
});

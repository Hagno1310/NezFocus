import { SERVER_NAME_MAX, type ServerTemplate } from '@nezfocus/shared';
import { usePreventRemove } from '@react-navigation/native';
import {
  ArchiveRestore,
  Camera,
  Circle,
  CircleDot,
  Hash,
  LampDesk,
  Ticket,
  WifiOff,
  type LucideIcon,
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Image,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from 'zustand';
import { gatewayStore } from '../../../domain/gateway/gatewayStore';
import { radius, size, space, useTheme } from '../../../shared/theme';
import { Button } from '../../../shared/ui/Button';
import { FormMessage } from '../../../shared/ui/FormMessage';
import { Icon } from '../../../shared/ui/Icon';
import { ScreenHeader } from '../../../shared/ui/ScreenHeader';
import { SettingsRow } from '../../../shared/ui/SettingsRow';
import { useDeletedServers } from '../hooks/useServerLifecycle';
import { Text } from '../../../shared/ui/Text';
import { TextField } from '../../../shared/ui/TextField';
import type { ImageFile } from '../../../domain/attachments/AttachmentRepository';
import {
  pickFromLibrary,
  type PickedPhoto,
} from '../../media/PhotoSourceSheet';
import { useCreateServer } from '../hooks/useCreateServer';

const PICKER = 96; // S-HOME-06 name-server: round icon slot 96

type Props = {
  cropped?: ImageFile; // the icon, back from the crop screen
  onCrop: (photo: PickedPhoto) => void;
  onClose: () => void;
  onJoinByCode: () => void;
  onDeleted: () => void; // S-HOME-06 `restore-list`
  onCreated: () => void;
};

// 02 › S-HOME-06 (create part): choose-template → name-server → creating / create-error.
export function CreateServerScreen({
  cropped,
  onCrop,
  onClose,
  onJoinByCode,
  onDeleted,
  onCreated,
}: Props) {
  const deleted = useDeletedServers();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const online = useStore(gatewayStore, (s) => s.online);
  const [step, setStep] = useState<'choose' | 'name'>('choose');
  // S-HOME-06 choose-template: Study Server is picked to begin with.
  const [template, setTemplate] = useState<ServerTemplate>('study_server');
  const [name, setName] = useState('');
  // Leave only after a render without the Back guard below, or it would block the way out.
  const [created, setCreated] = useState(false);
  const create = useCreateServer(() => setCreated(true));
  useEffect(() => {
    if (created) onCreated();
  }, [created, onCreated]);

  // Back at name-server returns to choose-template and keeps the name (S-HOME-06 › Tương tác).
  // While creating, Back waits: the request may still land and open the new server.
  const back = () => {
    if (create.pending) return;
    if (step === 'choose') return onClose();
    create.clearError();
    setStep('choose');
  };
  usePreventRemove((step === 'name' || create.pending) && !created, back);

  // The icon is optional and only uploaded with "Tạo server" (P1-A4.7 #211).
  const icon = cropped ?? null;
  const pickIcon = async () => {
    const photo = await pickFromLibrary();
    if (photo === 'type') return create.setIconError('type');
    create.clearIconError();
    if (photo) onCrop(photo);
  };
  const submit = () => void create.submit(template, name, icon ?? undefined);
  const failure = create.error && create.error !== 'name' && (
    <FormMessage
      tone="error"
      text={
        create.error === 'other'
          ? t('auth.errors.other')
          : t(
              create.error === 'max-servers'
                ? 'servers.create.maxServers'
                : 'servers.create.network',
            )
      }
    />
  );

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.flex, { backgroundColor: colors.bg }]}
    >
      <ScreenHeader
        title={
          step === 'choose'
            ? t('servers.create.title')
            : t(`servers.create.nameTitle_${template}`)
        }
        onBack={back}
      />
      <ScrollView
        style={styles.flex}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.body,
          { paddingBottom: bottom + space[3] },
        ]}
      >
        {step === 'choose' ? (
          <>
            <Text variant="title-2" accessibilityRole="header">
              {t('servers.create.section')}
            </Text>
            <TemplateCard
              icon={LampDesk}
              title={t('servers.create.studyTitle')}
              chip={t('servers.create.studyChip')}
              body={t('servers.create.studyBody')}
              selected={template === 'study_server'}
              onPress={() => setTemplate('study_server')}
            />
            <TemplateCard
              icon={Hash}
              title={t('servers.create.generalTitle')}
              body={t('servers.create.generalBody')}
              selected={template === 'general'}
              onPress={() => setTemplate('general')}
            />
            <View style={styles.gap} />
            <Text variant="title-2" accessibilityRole="header">
              {t('servers.create.joinSection')}
            </Text>
            <SettingsRow
              icon={Ticket}
              label={t('servers.create.join')}
              onPress={onJoinByCode}
            />
            {/* S-HOME-06 `restore` (SRV-05 v1.7): only while there is one. */}
            {!!deleted.data?.length && (
              <SettingsRow
                icon={ArchiveRestore}
                label={t('servers.restore.row')}
                value={String(deleted.data.length)}
                onPress={onDeleted}
              />
            )}
          </>
        ) : (
          <>
            <View style={styles.pickerWrap}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('servers.create.addPhoto')}
                disabled={create.pending}
                onPress={() => void pickIcon()}
                style={({ pressed }) => [
                  styles.picker,
                  { borderColor: colors['border-input'] },
                  pressed && { backgroundColor: colors['overlay-pressed'] },
                ]}
              >
                {icon ? (
                  <Image
                    source={{ uri: icon.uri }}
                    style={styles.pickerImage}
                  />
                ) : (
                  <>
                    <Icon as={Camera} />
                    <Text variant="label" color="text-secondary">
                      {t('servers.create.addPhoto')}
                    </Text>
                  </>
                )}
              </Pressable>
              {create.iconError === 'type' || create.iconError === 'too-big' ? (
                <FormMessage
                  tone="error"
                  text={t(
                    create.iconError === 'type'
                      ? 'me.uploadType'
                      : 'me.uploadTooBig',
                  )}
                />
              ) : (
                <Text variant="label" color="text-tertiary">
                  {t('servers.create.optional')}
                </Text>
              )}
            </View>
            <TextField
              label={t('servers.create.nameLabel')}
              placeholder={t(`servers.create.namePlaceholder_${template}`)}
              value={name}
              onChangeText={(v) => {
                setName(v);
                if (create.error === 'name') create.clearError();
              }}
              error={
                create.error === 'name' ? t('servers.create.nameError') : null
              }
              readonly={create.pending}
              maxLength={SERVER_NAME_MAX}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={online ? submit : undefined}
            />
          </>
        )}
        <View style={styles.flex} />
        {!online ? (
          <View style={styles.offline}>
            <Icon as={WifiOff} size="sm" />
            <Text variant="label" color="text-secondary" style={styles.flex}>
              {t('servers.create.offline')}
            </Text>
          </View>
        ) : (
          step === 'name' && failure
        )}
        <Button
          size="L"
          fullWidth
          label={t(
            step === 'choose'
              ? 'servers.create.continue'
              : 'servers.create.submit',
          )}
          loading={step === 'name' && create.pending}
          disabled={!online}
          onPress={step === 'choose' ? () => setStep('name') : submit}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function TemplateCard({
  icon,
  title,
  chip,
  body,
  selected,
  onPress,
}: {
  icon: LucideIcon;
  title: string;
  chip?: string;
  body: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${title}. ${body}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          borderColor: selected ? colors.primary : colors.border,
          backgroundColor: pressed
            ? colors['overlay-pressed']
            : selected
              ? colors['surface-1']
              : undefined,
        },
      ]}
    >
      <View style={styles.cardRow}>
        <Icon as={icon} size="md" color="text-primary" />
        <Text variant="headline" weight="600">
          {title}
        </Text>
        {chip && (
          <Text variant="label" weight="600" color="primary">
            {chip}
          </Text>
        )}
        <View style={styles.flex} />
        <Icon
          as={selected ? CircleDot : Circle}
          size="lg"
          color={selected ? 'primary' : 'border-input'}
        />
      </View>
      <Text variant="body-sm" color="text-secondary">
        {body}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: {
    flexGrow: 1,
    gap: space[2] + space[1], // frame Body gap 12
    paddingTop: space[2],
    paddingHorizontal: space[3],
  },
  gap: { height: space[2] },
  card: {
    borderWidth: size.hairline,
    borderRadius: radius.button,
    padding: space[3],
    gap: space[1],
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  pickerWrap: {
    alignItems: 'center',
    gap: space[2],
    paddingVertical: space[2],
  },
  picker: {
    width: PICKER,
    height: PICKER,
    borderRadius: radius.server,
    borderWidth: size.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[1],
    overflow: 'hidden',
  },
  pickerImage: { width: PICKER, height: PICKER },
  offline: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
});

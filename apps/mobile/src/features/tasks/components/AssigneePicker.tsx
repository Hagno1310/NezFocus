import type { ServerMember } from '@nezfocus/shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { pickableMembers } from '../../../domain/tasks/taskPeople';
import { space } from '../../../shared/theme';
import { Button } from '../../../shared/ui/Button';
import { Checkbox } from '../../../shared/ui/Checkbox';
import { MemberRow } from '../../../shared/ui/MemberRow';
import { PlainSheet } from '../../../shared/ui/Overlay';
import { Text } from '../../../shared/ui/Text';
import { SearchField } from '../../../shared/ui/TextField';

const SHEET_SHARE = 0.88; // "cao gần hết màn"

// S-TASK-03 `assignee-picker` (STUDY-06): "Tôi (An)" first, then who views the channel by name;
// MemberRow · username (56) with the Checkbox on the right; "Đã chọn n · Xong".
export function AssigneePicker({
  visible,
  members,
  meId,
  chosen,
  exclude = [],
  onDone,
  onDismiss,
}: {
  visible: boolean;
  members: readonly ServerMember[];
  meId: string | null;
  chosen: readonly string[];
  // S-TASK-02 "Thêm người": only who is not on the task yet (chốt #32).
  exclude?: readonly string[];
  onDone: (ids: string[]) => void;
  onDismiss: () => void;
}) {
  const { t } = useTranslation();
  const { height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets(); // the sheet adds the bottom inset under its content
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string[]>([...chosen]);
  const [shown, setShown] = useState(visible);
  if (visible !== shown) {
    setShown(visible);
    if (visible) {
      setPicked([...chosen]);
      setQuery('');
    }
  }
  const rows = pickableMembers(members, meId, query).filter(
    (m) => !exclude.includes(m.user.id),
  );
  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  return (
    <PlainSheet visible={visible} onDismiss={onDismiss}>
      <View
        style={[styles.body, { height: height * SHEET_SHARE - top - bottom }]}
      >
        <Text variant="title-2" accessibilityRole="header">
          {t('tasks.assignees')}
        </Text>
        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder={t('tasks.pickerSearch')}
        />
        <FlatList
          style={styles.list}
          data={rows}
          keyboardShouldPersistTaps="handled"
          keyExtractor={(m) => m.user.id}
          ListEmptyComponent={
            query ? (
              <Text color="text-secondary" style={styles.empty}>
                {t('tasks.pickerNoMatch', { query })}
              </Text>
            ) : undefined
          }
          renderItem={({ item: m }) => {
            const name = m.user.display_name ?? m.user.username ?? '';
            const on = picked.includes(m.user.id);
            return (
              <MemberRow
                variant="username"
                name={m.user.id === meId ? t('tasks.pickerMe', { name }) : name}
                avatarName={name}
                self={m.user.id === meId}
                username={m.user.username}
                avatar={m.user.avatar?.['128']}
                accessibilityLabel={name}
                onPress={() => toggle(m.user.id)}
                right={
                  <Checkbox
                    boxOnly
                    checked={on}
                    label={name}
                    onChange={() => toggle(m.user.id)}
                  />
                }
              />
            );
          }}
        />
        <View style={styles.footer}>
          <Text variant="body-sm" color="text-secondary">
            {t('tasks.pickerChosen', { count: picked.length })}
          </Text>
          <Button label={t('tasks.done')} onPress={() => onDone(picked)} />
        </View>
      </View>
    </PlainSheet>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space[3], paddingBottom: space[3], gap: space[3] },
  list: { flex: 1, marginHorizontal: -space[3] }, // MemberRow brings its own side padding
  empty: { padding: space[3] },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});

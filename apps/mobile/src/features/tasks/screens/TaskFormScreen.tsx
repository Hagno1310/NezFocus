import {
  TASK_DESCRIPTION_MAX,
  TASK_TITLE_MAX,
  type ServerMember,
  type Task,
} from '@nezfocus/shared';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Calendar,
  CircleAlert,
  Hash,
  Users,
  WifiOff,
} from 'lucide-react-native';
import { useRef, useState, type ComponentRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  View,
  type TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from 'zustand';
import { taskRepository } from '../../../data/tasks';
import { gatewayStore } from '../../../domain/gateway/gatewayStore';
import { homeStore } from '../../../domain/servers/homeStore';
import { sessionStore } from '../../../domain/session/sessionStore';
import {
  draftOf,
  dueAtOf,
  whenOf,
  zonedMoment,
  type DueDraft,
} from '../../../domain/tasks/taskDates';
import { taskFailure } from '../../../domain/tasks/taskFailure';
import { meFirst } from '../../../domain/tasks/taskPeople';
import { space, useTheme } from '../../../shared/theme';
import { Button } from '../../../shared/ui/Button';
import { SystemBanner } from '../../../shared/ui/Feedback';
import { FormMessage } from '../../../shared/ui/FormMessage';
import { Icon } from '../../../shared/ui/Icon';
import { ScreenHeader } from '../../../shared/ui/ScreenHeader';
import { SettingsRow } from '../../../shared/ui/SettingsRow';
import { Text } from '../../../shared/ui/Text';
import { TextField } from '../../../shared/ui/TextField';
import { showToast } from '../../../shared/ui/Toast';
import { useChatClock } from '../../chat/hooks/useChatClock';
import { useMembers } from '../../servers/hooks/useMembers';
import { AssigneePicker } from '../components/AssigneePicker';
import { DeadlineSheet } from '../components/DeadlineSheet';
import { putBoardTask, taskKey } from '../hooks/useBoardTasks';
import { namesText, whenText } from '../taskText';

// DEC-42 (40017): a deadline must lie ahead of now.
const passed = (ms: number) => ms <= Date.now();

const NAMES_MAX = 2; // "An, Bình"; from 3 people "3 người" (S-TASK-03 `filled`)

type Person = { id: string; name: string; uri?: string | null };

// S-TASK-03 Thêm / sửa việc: `create`, `filled`, `edit`, `keyboard-open`, `deadline-sheet`,
// `date-picker`, `time-picker`, `assignee-picker`, `invalid-assignee`, `saving`, `past-due`;
// Edge case `board-disabled` (REQ-STUDY-06 AC3 / AC6, DEC-42, CR-28 #7: no saving offline).
export function TaskFormScreen({
  serverId,
  channelId,
  taskId,
  onBack,
  onSaved,
}: {
  serverId: string;
  channelId: string;
  taskId?: string; // `edit`
  onBack: () => void;
  onSaved: (task: Task) => void; // S-TASK-02 of the task just saved
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const client = useQueryClient();
  const { now, timeZone } = useChatClock();
  const offline = useStore(gatewayStore, (s) => s.banner === 'offline');
  const meId = useStore(sessionStore, (s) => s.user?.id ?? null);
  const channel = useStore(homeStore, (s) =>
    s.channels[serverId]?.find((c) => c.id === channelId),
  );
  const server = useStore(homeStore, (s) =>
    s.servers?.find((x) => x.id === serverId),
  );
  const members = useMembers(serverId, channelId);
  const editing = useQuery({
    queryKey: taskKey(taskId ?? ''),
    queryFn: () => taskRepository.get(taskId!),
    enabled: !!taskId,
  });
  const old = editing.data;
  const description = useRef<ComponentRef<typeof TextInput>>(null);

  const [form, setForm] = useState<{
    title: string;
    description: string;
    due: DueDraft | null;
    assignees: string[];
  } | null>(
    taskId ? null : { title: '', description: '', due: null, assignees: [] },
  );
  if (!form && old)
    setForm({
      title: old.title,
      description: old.description ?? '',
      due: old.due_at ? draftOf(old.due_at, timeZone) : null,
      assignees: old.assignees.map((a) => a.id),
    });
  const [titleError, setTitleError] = useState<string | null>(null);
  const [dueError, setDueError] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [sheet, setSheet] = useState<'due' | 'people' | null>(null);

  if (!form || !channel) return null;

  // Names for the chosen ones: the channel's members, or the task's own copy (someone who lost
  // access stays chosen while editing).
  const known = new Map<string, Person>();
  for (const a of old?.assignees ?? [])
    known.set(a.id, {
      id: a.id,
      name: a.display_name ?? a.username ?? t('ui.deletedUser'),
      uri: a.avatar?.['128'],
    });
  for (const m of members.data ?? [])
    known.set(m.user.id, {
      id: m.user.id,
      name: m.user.display_name ?? m.user.username ?? t('ui.deletedUser'),
      uri: m.user.avatar?.['128'],
    });
  const chosen = meFirst(
    form.assignees.map((id) => known.get(id) ?? { id, name: '…' }),
    meId,
  );
  const peopleValue =
    chosen.length === 0
      ? t('tasks.unassigned')
      : chosen.length > NAMES_MAX
        ? t('tasks.people', { count: chosen.length })
        : chosen.map((p) => p.name).join(', ');
  const dueMoment =
    form.due && zonedMoment(form.due.date, form.due.time, timeZone);
  const dueValue = form.due
    ? whenText(t, whenOf(new Date(dueMoment!).toISOString(), now, timeZone))
    : t('tasks.dueNone');
  const set = (patch: Partial<typeof form>) => {
    setForm({ ...form, ...patch });
    setFormError(null);
  };

  const fail = async (err: unknown) => {
    switch (taskFailure(err)) {
      case 'invalid-assignee': {
        // Who can no longer view the channel: ask the list again and compare (40016).
        const now = (await members.refetch()).data ?? [];
        const viewers = new Set(
          now
            .filter((m: ServerMember) => m.user.username !== null)
            .map((m) => m.user.id),
        );
        const lost = chosen
          .filter((p) => !viewers.has(p.id))
          .map((p) => p.name);
        return setFormError(
          t('tasks.invalidAssignee', { names: namesText(t, lost) }),
        );
      }
      case 'past-due':
        return setDueError(true);
      case 'max-open':
        return setFormError(t('tasks.maxOpen'));
      case 'forbidden':
      case 'gone': {
        // STUDY-06 AC6 edge `board-disabled`: what was typed stays.
        const off = !homeStore
          .getState()
          .channels[serverId]?.find((c) => c.id === channelId)
          ?.task_board_enabled;
        if (off) return setFormError(t('tasks.boardDisabled'));
        return setFormError(
          taskFailure(err) === 'gone'
            ? t('tasks.gone')
            : t('chat.noLongerAllowed'),
        );
      }
      case 'offline':
        return showToast({ icon: WifiOff, message: t('chat.cannotConnect') });
      default:
        return showToast({
          icon: CircleAlert,
          message: t('chat.somethingWrong'),
        });
    }
  };

  const save = async () => {
    const title = form.title.trim();
    const pastDue = dueMoment !== null && passed(dueMoment);
    setTitleError(title ? null : t('tasks.titleRequired'));
    setDueError(pastDue);
    if (!title || pastDue) return;
    setSaving(true);
    setFormError(null);
    const due_at = form.due && dueAtOf(form.due, timeZone);
    try {
      if (!old) {
        const task = await taskRepository.create(channelId, {
          title,
          description: form.description,
          due_at,
          assignee_ids: form.assignees,
        });
        return onSaved(task);
      }
      let task = old;
      const patch = {
        ...(title !== old.title && { title }),
        ...(form.description.trim() !== (old.description ?? '') && {
          description: form.description,
        }),
        ...(due_at !== old.due_at && { due_at }),
      };
      if (Object.keys(patch).length)
        task = await taskRepository.update(old.id, patch);
      const before = old.assignees.map((a) => a.id);
      for (const id of form.assignees.filter((x) => !before.includes(x)))
        task = await taskRepository.assign(old.id, id);
      for (const id of before.filter((x) => !form.assignees.includes(x)))
        task = await taskRepository.unassign(old.id, id);
      putBoardTask(client, task);
      onSaved(task);
    } catch (err) {
      await fail(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.screen, { backgroundColor: colors.bg }]}
    >
      <ScreenHeader
        title={old ? t('tasks.formEdit') : t('tasks.formCreate')}
        onBack={onBack}
      />
      {offline && <SystemBanner kind="offline" />}
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.channel}>
          <Icon as={Hash} size="xs" color="text-tertiary" />
          <Text
            variant="label"
            color="text-tertiary"
            numberOfLines={1}
            style={styles.flex}
          >
            {t('tasks.channelLine', {
              channel: channel.name,
              server: server?.name ?? '',
            })}
          </Text>
        </View>
        <TextField
          label={t('tasks.title')}
          placeholder={t('tasks.titlePlaceholder')}
          value={form.title}
          onChangeText={(title) => {
            set({ title });
            setTitleError(null);
          }}
          counterMax={TASK_TITLE_MAX}
          error={titleError}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => description.current?.focus()}
        />
        <TextField
          ref={description}
          label={t('tasks.description')}
          placeholder={t('tasks.descriptionPlaceholder')}
          value={form.description}
          onChangeText={(d) => set({ description: d })}
          maxLength={TASK_DESCRIPTION_MAX}
          multiline
          minLines={3}
        />
        <View>
          <SettingsRow
            icon={Calendar}
            label={t('tasks.due')}
            value={dueValue}
            chevron
            onPress={() => setSheet('due')}
          />
          {dueError && (
            <FormMessage
              variant="field"
              tone="error"
              icon={CircleAlert}
              text={t('tasks.pastDue')}
            />
          )}
          <SettingsRow
            icon={Users}
            label={t('tasks.assignees')}
            people={chosen.length ? chosen.slice(0, 3) : undefined}
            value={peopleValue}
            chevron
            onPress={() => setSheet('people')}
          />
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: bottom + space[2] }]}>
        {formError && <FormMessage tone="error" text={formError} />}
        {offline && (
          <View style={styles.reason}>
            <Icon as={WifiOff} size="xs" color="text-tertiary" />
            <Text variant="label" color="text-tertiary" style={styles.flex}>
              {t('tasks.offlineReason')}
            </Text>
          </View>
        )}
        <Button
          size="L"
          fullWidth
          label={old ? t('tasks.save') : t('tasks.formCreate')}
          loading={saving}
          disabled={offline}
          onPress={() => void save()}
        />
      </View>
      <DeadlineSheet
        visible={sheet === 'due'}
        due={form.due}
        now={now}
        timeZone={timeZone}
        onDismiss={() => setSheet(null)}
        onDone={(due) => {
          setSheet(null);
          set({ due });
          // DEC-42: shown as soon as the sheet closes on a passed moment.
          setDueError(
            !!due && passed(zonedMoment(due.date, due.time, timeZone)),
          );
        }}
      />
      <AssigneePicker
        visible={sheet === 'people'}
        members={members.data ?? []}
        meId={meId}
        chosen={form.assignees}
        onDismiss={() => setSheet(null)}
        onDone={(assignees) => {
          setSheet(null);
          set({ assignees });
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  body: { paddingHorizontal: space[3], paddingBottom: space[3], gap: space[3] },
  channel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    paddingTop: space[2],
  },
  footer: { paddingHorizontal: space[3], paddingTop: space[2], gap: space[2] },
  reason: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
});

import {
  taskLink,
  type MessageAuthor,
  type Task,
  type TaskAssignee,
  type TaskStatus,
} from '@nezfocus/shared';
import { useQueryClient } from '@tanstack/react-query';
import * as Clipboard from 'expo-clipboard';
import {
  Calendar,
  Circle,
  EllipsisVertical,
  EyeOff,
  Hand,
  Hash,
  Link,
  LogOut,
  Pencil,
  Trash2,
  UserPlus,
  WifiOff,
  X,
} from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from 'zustand';
import { taskRepository } from '../../../data/tasks';
import { gatewayStore } from '../../../domain/gateway/gatewayStore';
import { openMemberProfile } from '../../../domain/friends/profileSheet';
import { homeStore } from '../../../domain/servers/homeStore';
import { sessionStore } from '../../../domain/session/sessionStore';
import { whenOf } from '../../../domain/tasks/taskDates';
import { historyStamp } from '../../../domain/tasks/taskHistory';
import { meFirst, taskAbilities } from '../../../domain/tasks/taskPeople';
import { size, space, useTheme } from '../../../shared/theme';
import { Button, IconButton } from '../../../shared/ui/Button';
import { Skeleton, SystemBanner } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { MemberRow } from '../../../shared/ui/MemberRow';
import { ActionSheet, Dialog } from '../../../shared/ui/Overlay';
import { ScreenHeader } from '../../../shared/ui/ScreenHeader';
import { SectionLabel } from '../../../shared/ui/SectionLabel';
import { SegmentedControl } from '../../../shared/ui/SegmentedControl';
import { SettingsRow } from '../../../shared/ui/SettingsRow';
import { Text } from '../../../shared/ui/Text';
import { showToast } from '../../../shared/ui/Toast';
import { useChatClock } from '../../chat/hooks/useChatClock';
import { usePresence } from '../../presence/hooks/usePresence';
import { useMembers } from '../../servers/hooks/useMembers';
import { useServerAccess } from '../../servers/hooks/useServerAccess';
import { AssigneePicker } from '../components/AssigneePicker';
import { HistoryLines } from '../components/HistoryLines';
import {
  dropBoardTask,
  putBoardTask,
  taskKey,
  withStatus,
} from '../hooks/useBoardTasks';
import {
  refreshHistory,
  useTaskDetail,
  useTaskHistory,
} from '../hooks/useTaskDetail';
import { failToast } from '../hooks/useTaskStatus';
import { stampText, statusLabel, whenText } from '../taskText';

const HISTORY_SHORT = 3; // S-TASK-02: the newest 3, then "Xem toàn bộ lịch sử"
const STATUSES = ['todo', 'doing', 'done'] as const;

// S-TASK-02 Chi tiết việc: `assignee`, `creator`, `viewer`, `unassigned`, `lost-access-assignee`,
// `delete-confirm`, `lost-access`, `loading`, `offline`; Edge `removed-while-viewing`,
// `long-title-detail`, `many-assignees`, `large-text-detail` (REQ-STUDY-06 AC7, AC9, AC10).
export function TaskDetailScreen({
  taskId,
  onBack,
  onEdit,
  onHistory,
  onOpenChannel,
  onTasks,
}: {
  taskId: string;
  onBack: () => void;
  onEdit: (task: Task) => void;
  onHistory: () => void;
  onOpenChannel: (task: Task) => void;
  onTasks: () => void; // "Về Việc cần làm"
}) {
  const { t } = useTranslation();
  const state = useTaskDetail(taskId);
  const offline = useStore(gatewayStore, (s) => s.banner === 'offline');
  const header = (action?: ReactNode) => (
    <ScreenHeader title={t('tasks.detail')} onBack={onBack} action={action} />
  );
  switch (state.kind) {
    case 'loading':
      return (
        <Screen>
          {header()}
          {offline && <SystemBanner kind="offline" />}
          <View style={styles.skeleton}>
            <Skeleton width="60%" height={20} />
            <Skeleton width="100%" height={36} />
            {Array.from({ length: HISTORY_SHORT }, (_, i) => (
              <Skeleton key={i} width={`${80 - i * 15}%`} height={14} />
            ))}
          </View>
        </Screen>
      );
    case 'lost':
    case 'deleted':
      return (
        <Screen>
          {header()}
          <Gone deleted={state.kind === 'deleted'} onTasks={onTasks} />
        </Screen>
      );
    case 'ready':
      return (
        <Detail
          task={state.task}
          offline={offline}
          header={header}
          onBack={onBack}
          onEdit={onEdit}
          onHistory={onHistory}
          onOpenChannel={onOpenChannel}
        />
      );
  }
}

function Screen({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      {children}
    </View>
  );
}

// `lost-access`, and 05 › Chỉ ghi luật "Việc bị xóa khi đang xem".
function Gone({ deleted, onTasks }: { deleted: boolean; onTasks: () => void }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <>
      <View style={styles.middle}>
        <EyeOff size={size.anchorIcon} color={colors['text-tertiary']} />
        <Text variant="title-2" style={styles.centerText}>
          {deleted ? t('tasks.gone') : t('tasks.lostTitle')}
        </Text>
        <Text color="text-secondary" style={styles.centerText}>
          {deleted ? t('tasks.deletedBody') : t('tasks.lostBody')}
        </Text>
      </View>
      <View style={styles.bottom}>
        <Button
          size="L"
          fullWidth
          label={t('tasks.backToTasks')}
          onPress={onTasks}
        />
      </View>
    </>
  );
}

const nameOf = (p: MessageAuthor) => p.display_name ?? p.username;

function Detail({
  task,
  offline,
  header,
  onBack,
  onEdit,
  onHistory,
  onOpenChannel,
}: {
  task: Task;
  offline: boolean;
  header: (action?: ReactNode) => ReactNode;
  onBack: () => void;
  onEdit: (task: Task) => void;
  onHistory: () => void;
  onOpenChannel: (task: Task) => void;
}) {
  const { t } = useTranslation();
  const client = useQueryClient();
  const { bottom } = useSafeAreaInsets();
  const { now, timeZone } = useChatClock();
  const meId = useStore(sessionStore, (s) => s.user?.id ?? null);
  const access = useServerAccess(task.server_id);
  const channel = useStore(homeStore, (s) =>
    s.channels[task.server_id]?.find((c) => c.id === task.channel_id),
  );
  const perms = access && channel ? access.channelPerms(channel) : 0n;
  const can = taskAbilities(task, meId, perms);
  const members = useMembers(task.server_id, task.channel_id);
  const history = useTaskHistory(task.id);
  const [menu, setMenu] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState(false);

  const done = (saved: Task) => {
    putBoardTask(client, saved);
    void refreshHistory(client, task.id);
  };
  // One change at a time; a refusal tells why (C-12 toasts) and puts the server's copy back.
  const run = async (work: () => Promise<Task>, after?: () => void) => {
    if (busy) return;
    setBusy(true);
    try {
      done(await work());
      after?.();
    } catch (err) {
      putBoardTask(client, task);
      failToast(t, err, false);
    } finally {
      setBusy(false);
    }
  };

  const setStatus = (next: TaskStatus) => {
    if (next === task.status || busy) return;
    putBoardTask(client, withStatus(task, next));
    setBusy(true);
    taskRepository
      .update(task.id, { status: next })
      .then(done, (err: unknown) => {
        putBoardTask(client, task);
        failToast(t, err, task.status === 'done');
      })
      .finally(() => setBusy(false));
  };
  const take = () => run(() => taskRepository.assign(task.id, '@me'));
  const leave = () =>
    run(
      () => taskRepository.unassign(task.id, '@me'),
      () => showToast({ icon: LogOut, message: t('tasks.left') }),
    );
  const removePerson = (a: TaskAssignee) =>
    run(
      () => taskRepository.unassign(task.id, a.id),
      () =>
        showToast({
          icon: X,
          message: t('tasks.removedPerson', {
            name: nameOf(a) ?? t('tasks.deletedAccount'),
          }),
        }),
    );
  // Chốt #32: "Xong" saves at once, no Toast.
  const addPeople = (ids: string[]) => {
    setPicking(false);
    const fresh = ids.filter((id) => !task.assignees.some((a) => a.id === id));
    if (!fresh.length) return;
    void run(async () => {
      let saved = task;
      for (const id of fresh) saved = await taskRepository.assign(task.id, id);
      return saved;
    });
  };
  const remove = () => {
    setBusy(true);
    taskRepository
      .remove(task.id)
      .then(() => {
        setConfirming(false);
        dropBoardTask(client, task);
        client.removeQueries({ queryKey: taskKey(task.id) });
        onBack();
      })
      .catch((err: unknown) => {
        setConfirming(false);
        failToast(t, err, false);
      })
      .finally(() => setBusy(false));
  };

  const due = task.due_at
    ? whenText(
        t,
        whenOf(task.due_at, now, timeZone, Date.parse(task.due_at) < now),
      )
    : t('tasks.noDue');
  const assignees = meFirst(task.assignees, meId);
  const entries = history.entries ?? [];
  const reason = offline && (
    <View style={styles.reason}>
      <Icon as={WifiOff} size="xs" color="text-tertiary" />
      <Text variant="label" color="text-tertiary" style={styles.flex}>
        {t('tasks.offlineChange')}
      </Text>
    </View>
  );

  return (
    <Screen>
      {header(
        <IconButton
          icon={EllipsisVertical}
          label={t('tasks.moreActions')}
          onPress={() => setMenu(true)}
        />,
      )}
      {offline && <SystemBanner kind="offline" />}
      <ScrollView contentContainerStyle={styles.body}>
        <Text variant="title-2" style={styles.title}>
          {task.title}
        </Text>
        {can.status ? (
          <View style={styles.segment}>
            <SegmentedControl
              segments={STATUSES.map((s) => ({
                key: s,
                label: statusLabel(t, s),
                disabled: offline,
              }))}
              value={task.status}
              onChange={setStatus}
            />
            {reason}
          </View>
        ) : (
          <SettingsRow
            icon={Circle}
            label={t('tasks.status')}
            value={statusLabel(t, task.status)}
            chevron={false}
          />
        )}
        <SettingsRow
          icon={Calendar}
          label={t('tasks.due')}
          value={due}
          chevron={false}
        />
        <SettingsRow
          icon={Hash}
          label={t('tasks.channel')}
          value={t('tasks.channelLine', {
            channel: `#${task.channel_name}`,
            server: task.server_name,
          })}
          onPress={() => onOpenChannel(task)}
        />
        <Group label={t('tasks.creatorGroup')} />
        <Creator task={task} meId={meId} />
        <Group
          label={
            assignees.length
              ? t('tasks.assigneesGroupCount', { count: assignees.length })
              : t('tasks.assigneesGroup')
          }
        />
        {assignees.length === 0 && (
          <Text color="text-secondary" style={styles.unassigned}>
            {t('tasks.unassigned')}
          </Text>
        )}
        {assignees.map((a) => (
          <Assignee
            key={a.id}
            person={a}
            serverId={task.server_id}
            me={a.id === meId}
            onRemove={
              can.removePeople && a.id !== meId
                ? () => void removePerson(a)
                : undefined
            }
            offline={offline}
          />
        ))}
        {(can.addPeople || can.leave) && (
          <View style={styles.actions}>
            {can.addPeople && (
              <Button
                variant="text"
                icon={UserPlus}
                label={t('tasks.addPeople')}
                disabled={offline}
                onPress={() => setPicking(true)}
              />
            )}
            {can.leave && (
              <Button
                variant="text"
                icon={LogOut}
                label={t('tasks.leave')}
                disabled={offline}
                onPress={() => void leave()}
              />
            )}
          </View>
        )}
        {!!task.description && (
          <>
            <Group label={t('tasks.descriptionGroup')} />
            <Text style={styles.description}>{task.description}</Text>
          </>
        )}
        {entries.length > 0 && (
          <>
            <Group label={t('tasks.historyGroup')} />
            <HistoryLines
              entries={entries.slice(0, HISTORY_SHORT)}
              stamp={(e) =>
                stampText(t, historyStamp(e.created_at, now, timeZone))
              }
            />
            {entries.length > HISTORY_SHORT && (
              <View style={styles.historyMore}>
                <Button
                  variant="text"
                  label={t('tasks.historyAll')}
                  onPress={onHistory}
                />
              </View>
            )}
          </>
        )}
      </ScrollView>
      {can.take && (
        <View style={[styles.bottom, { paddingBottom: space[3] + bottom }]}>
          {!can.status && reason}
          <Button
            size="L"
            fullWidth
            icon={Hand}
            label={t('tasks.take')}
            disabled={offline}
            loading={busy}
            onPress={() => void take()}
          />
        </View>
      )}
      <ActionSheet
        visible={menu}
        title={task.title}
        cancel={false}
        onDismiss={() => setMenu(false)}
        groups={[
          {
            items: [
              ...(can.edit
                ? [
                    {
                      label: t('tasks.edit'),
                      icon: Pencil,
                      onPress: () => {
                        setMenu(false);
                        onEdit(task);
                      },
                    },
                  ]
                : []),
              {
                label: t('tasks.copyLink'),
                icon: Link,
                onPress: () => {
                  setMenu(false);
                  void Clipboard.setStringAsync(taskLink(task.id)).then(() =>
                    showToast({ icon: Link, message: t('tasks.copied') }),
                  );
                },
              },
              ...(can.remove
                ? [
                    {
                      label: t('tasks.delete'),
                      icon: Trash2,
                      destructive: true,
                      disabled: offline,
                      hint: offline ? t('chat.needsNetwork') : undefined,
                      onPress: () => {
                        setMenu(false);
                        setConfirming(true);
                      },
                    },
                  ]
                : []),
            ],
          },
        ]}
      />
      <Dialog
        visible={confirming}
        title={t('tasks.deleteTitle')}
        body={t('tasks.deleteBody')}
        cancel={{
          label: t('tasks.cancel'),
          onPress: () => setConfirming(false),
        }}
        confirm={{
          label: t('tasks.deleteConfirm'),
          variant: 'danger',
          loading: busy,
          onPress: remove,
        }}
        onDismiss={() => setConfirming(false)}
      />
      <AssigneePicker
        visible={picking}
        members={members.data ?? []}
        meId={meId}
        chosen={[]}
        exclude={task.assignees.map((a) => a.id)}
        onDone={addPeople}
        onDismiss={() => setPicking(false)}
      />
    </Screen>
  );
}

function Group({ label }: { label: string }) {
  return <SectionLabel style={styles.group}>{label}</SectionLabel>;
}

// "Nội dung chữ (hàng Người tạo)" (CR-20 #7): mine "An (bạn)", left "Bình (đã rời server)" with
// no dot, a deleted account with no username and no tap.
function Creator({ task, meId }: { task: Task; meId: string | null }) {
  const { t } = useTranslation();
  const c = task.creator;
  const presence = usePresence(c.id);
  const name = nameOf(c);
  const me = c.id === meId;
  if (name === null)
    return (
      <MemberRow
        name={t('tasks.deletedAccount')}
        username={null}
        deleted
        variant="username"
      />
    );
  return (
    <MemberRow
      name={
        me
          ? t('tasks.nameMe', { name })
          : c.left_server
            ? t('tasks.nameLeft', { name })
            : name
      }
      username={c.username}
      avatar={c.avatar?.['128']}
      self={me}
      presence={c.left_server ? undefined : presence.status}
      variant="username"
      onPress={() => openMemberProfile(c.id, { serverId: task.server_id })}
    />
  );
}

// MemberRow · username; `x` for the creator / MANAGE_TASKS on someone else (AC9); "mất quyền
// truy cập" with `eye-off` `danger` when they lost VIEW_CHANNEL.
function Assignee({
  person,
  serverId,
  me,
  onRemove,
  offline,
}: {
  person: TaskAssignee;
  serverId: string;
  me: boolean;
  onRemove?: () => void;
  offline: boolean;
}) {
  const { t } = useTranslation();
  const presence = usePresence(person.id);
  const name = nameOf(person);
  const shown = name
    ? me
      ? t('tasks.nameMe', { name })
      : name
    : t('tasks.deletedAccount');
  return (
    <MemberRow
      name={shown}
      username={person.username}
      avatar={person.avatar?.['128']}
      self={me}
      deleted={name === null}
      presence={name ? presence.status : undefined}
      variant="username"
      onPress={
        name ? () => openMemberProfile(person.id, { serverId }) : undefined
      }
      right={
        <View style={styles.right}>
          {!person.can_view && (
            <>
              <Text variant="label" color="danger">
                {t('tasks.lostAccessShort')}
              </Text>
              <Icon as={EyeOff} size="sm" color="danger" />
            </>
          )}
          {onRemove && (
            <IconButton
              icon={X}
              label={t('tasks.removePerson', { name: shown })}
              disabled={offline}
              onPress={onRemove}
            />
          )}
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  body: { paddingTop: space[1], paddingBottom: space[3] },
  title: { paddingTop: space[2], paddingHorizontal: space[3] },
  segment: {
    paddingTop: space[2] + space[1],
    paddingBottom: space[2],
    paddingHorizontal: space[3],
    gap: space[2],
  },
  reason: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  group: {
    paddingTop: space[3],
    paddingBottom: space[1],
    paddingHorizontal: space[3],
  },
  unassigned: { paddingHorizontal: space[3], paddingVertical: space[1] },
  right: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space[2],
    paddingTop: space[1],
    paddingHorizontal: space[2],
  },
  description: { paddingTop: space[1], paddingHorizontal: space[3] },
  historyMore: { paddingTop: space[1], paddingHorizontal: space[2] },
  bottom: {
    paddingTop: space[2],
    paddingHorizontal: space[3],
    paddingBottom: space[3],
    gap: space[2],
  },
  skeleton: { padding: space[3], gap: space[3] },
  middle: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: space[3],
    paddingHorizontal: space[3],
  },
  centerText: { textAlign: 'center' },
});

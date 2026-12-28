import {
  type MessageAuthor,
  type Task,
  type TaskAssignee,
  TaskStatus,
} from '@nezfocus/shared';
import {
  Calendar,
  CalendarX,
  Circle,
  EllipsisVertical,
  EyeOff,
  Hand,
  Hash,
  LogOut,
  UserPlus,
  UserRound,
  WifiOff,
  X,
} from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from 'zustand';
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
import { ScreenHeader } from '../../../shared/ui/ScreenHeader';
import { SegmentedControl } from '../../../shared/ui/SegmentedControl';
import { SettingsRow } from '../../../shared/ui/SettingsRow';
import { Text } from '../../../shared/ui/Text';
import { useChatClock } from '../../chat/hooks/useChatClock';
import { useNow } from '../../study/hooks/useSolo';
import { useShownPresence } from '../../presence/hooks/usePresence';
import { useMembers } from '../../servers/hooks/useMembers';
import { useServerAccess } from '../../servers/hooks/useServerAccess';
import { useServerChannels } from '../../servers/hooks/useServerChannels';
import { AssigneePicker } from '../components/AssigneePicker';
import { Block, GroupHead } from '../components/GroupHead';
import { HistoryLines } from '../components/HistoryLines';
import { DeleteTaskDialog, TaskMenu } from '../components/TaskMenu';
import { useTaskDetail, useTaskHistory } from '../hooks/useTaskDetail';
import { useTaskDetailActions } from '../hooks/useTaskActions';
import { stampText, statusLabel, whenText } from '../taskText';

const HISTORY_SHORT = 3; // S-TASK-02: the newest 3, then "Xem toàn bộ lịch sử"

// S-TASK-02 Chi tiết việc, every state and Edge case of spec 05 (REQ-STUDY-06 AC7, AC9, AC10).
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
  const { bottom } = useSafeAreaInsets();
  const { timeZone } = useChatClock();
  const now = useNow(60_000).getTime(); // a deadline or a timeout can pass while this is open
  const meId = useStore(sessionStore, (s) => s.user?.id ?? null);
  useServerChannels([task.server_id]);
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
  const { busy, setStatus, take, leave, removePerson, addPeople } =
    useTaskDetailActions(task);

  const due = task.due_at
    ? whenText(
        t,
        whenOf(task.due_at, now, timeZone, Date.parse(task.due_at) < now),
      )
    : t('tasks.noDue');
  const overdue =
    task.status !== 'done' && !!task.due_at && Date.parse(task.due_at) < now;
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
        <Text variant="title-1" style={styles.title}>
          {task.title}
        </Text>
        <View style={styles.due}>
          <Icon
            as={overdue ? CalendarX : Calendar}
            size="md"
            color={overdue ? 'danger' : 'text-secondary'}
          />
          <Text
            weight="500"
            color={overdue ? 'danger' : 'text-secondary'}
            style={styles.flex}
          >
            {overdue
              ? t('tasks.overdue', { when: due })
              : task.due_at
                ? t('tasks.dueLine', { when: due })
                : due}
          </Text>
        </View>
        {can.status ? (
          <View style={styles.segment}>
            <SegmentedControl
              segments={TaskStatus.options.map((s) => ({
                key: s,
                label: statusLabel(t, s),
                disabled: offline,
              }))}
              value={task.status}
              onChange={setStatus}
            />
            {reason}
          </View>
        ) : null}
        {!can.status && (
          <Block style={styles.facts}>
            <SettingsRow
              icon={Circle}
              label={t('tasks.status')}
              value={statusLabel(t, task.status)}
              chevron={false}
            />
          </Block>
        )}
        <GroupHead label={t('tasks.descriptionGroup')} />
        <Block style={styles.padded}>
          <Text color={task.description ? 'text-primary' : 'text-tertiary'}>
            {task.description || t('tasks.noDescription')}
          </Text>
        </Block>
        <GroupHead
          label={t('tasks.assigneesGroup')}
          count={assignees.length || undefined}
        />
        <Block>
          {assignees.length === 0 && (
            <Text color="text-secondary" style={styles.padded}>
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
        </Block>
        <GroupHead label={t('tasks.moreGroup')} />
        <Block style={styles.rows}>
          <Creator task={task} meId={meId} />
          <SettingsRow
            icon={Hash}
            label={t('tasks.channel')}
            value={t('tasks.channelLine', {
              channel: `#${task.channel_name}`,
              server: task.server_name,
            })}
            onPress={() => onOpenChannel(task)}
          />
        </Block>
        {entries.length > 0 && (
          <>
            <GroupHead label={t('tasks.historyGroup')} />
            <Block style={styles.history}>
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
            </Block>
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
      <TaskMenu
        open={menu ? { task } : null}
        can={{ ...can, status: false }}
        offline={offline}
        onStatus={() => {}}
        onEdit={onEdit}
        onDelete={() => setConfirming(true)}
        onDismiss={() => setMenu(false)}
      />
      <DeleteTaskDialog
        task={confirming ? task : null}
        onDismiss={() => setConfirming(false)}
        onDeleted={onBack}
      />
      <AssigneePicker
        visible={picking}
        members={members.data ?? []}
        meId={meId}
        chosen={[]}
        exclude={task.assignees.map((a) => a.id)}
        onDone={(ids) => {
          setPicking(false);
          void addPeople(ids);
        }}
        onDismiss={() => setPicking(false)}
      />
    </Screen>
  );
}

// "Nội dung chữ (hàng Người tạo)" (CR-20 #7): mine "An (bạn)", left "Bình (đã rời server)", a
// deleted account with no tap.
function Creator({ task, meId }: { task: Task; meId: string | null }) {
  const { t } = useTranslation();
  const c = task.creator;
  const name = nameOf(c);
  return (
    <SettingsRow
      icon={UserRound}
      label={t('tasks.creatorGroup')}
      value={
        name === null
          ? t('tasks.deletedAccount')
          : c.id === meId
            ? t('tasks.nameMe', { name })
            : c.left_server
              ? t('tasks.nameLeft', { name })
              : name
      }
      chevron={name !== null}
      onPress={
        name === null
          ? undefined
          : () => openMemberProfile(c.id, { serverId: task.server_id })
      }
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
  const presence = useShownPresence(person.id);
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
      surface="surface-1"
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
  due: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingTop: space[2],
    paddingHorizontal: space[3],
  },
  // C-15: the screen sets the row padding.
  rows: { paddingHorizontal: space[3] },
  facts: { marginTop: space[2], paddingHorizontal: space[3] },
  padded: { paddingHorizontal: space[3], paddingVertical: space[2] + space[1] },
  history: { paddingVertical: space[2] },
  right: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space[2],
    paddingVertical: space[1],
    paddingHorizontal: space[2],
  },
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

import {
  Permission,
  hasPermission,
  taskLink,
  type Task,
  type TaskStatus,
} from '@nezfocus/shared';
import { useQueryClient } from '@tanstack/react-query';
import * as Clipboard from 'expo-clipboard';
import {
  ChevronDown,
  ChevronRight,
  Circle,
  CircleCheck,
  CircleDot,
  Link,
  Pencil,
  Plus,
  Trash2,
  WifiOff,
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, StyleSheet, Vibration, View } from 'react-native';
import { useStore } from 'zustand';
import { taskRepository } from '../../../data/tasks';
import { homeStore } from '../../../domain/servers/homeStore';
import { sessionStore } from '../../../domain/session/sessionStore';
import { boardRows, type BoardGroup } from '../../../domain/tasks/boardRows';
import { requestTaskScreen } from '../../../domain/tasks/taskNav';
import { taskMeta } from '../../../domain/tasks/taskDates';
import { meFirst, taskAbilities } from '../../../domain/tasks/taskPeople';
import { size, space } from '../../../shared/theme';
import { Button } from '../../../shared/ui/Button';
import { Skeleton } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { ActionSheet, Dialog, type Lifted } from '../../../shared/ui/Overlay';
import { Text } from '../../../shared/ui/Text';
import { SearchField } from '../../../shared/ui/TextField';
import { TaskRow } from '../../../shared/ui/TaskRow';
import { showToast } from '../../../shared/ui/Toast';
import { useChatClock } from '../../chat/hooks/useChatClock';
import { useServerAccess } from '../../servers/hooks/useServerAccess';
import { dropBoardTask, useBoardTasks } from '../hooks/useBoardTasks';
import { failToast, useHeldTasks, useTaskStatus } from '../hooks/useTaskStatus';
import { metaText } from '../taskText';

const SEARCH_WAIT_MS = 300; // CR-20 #8: search once typing stops for 300 ms
const SKELETON_ROWS = 4; // S-HOME-03 `loading` (chốt #32)

const GROUP_LABEL = {
  doing: 'tasks.groupDoing',
  todo: 'tasks.groupTodo',
  done: 'tasks.groupDone',
} as const;

const STATUS_ICON = { todo: Circle, doing: CircleDot, done: CircleCheck };

// S-HOME-03 mục Việc: `task-board`, `task-search`, `task-row-menu`, `task-empty`,
// `task-board-off`, `loading`, `offline` (REQ-STUDY-06, CR-20).
export function TaskBoard({
  serverId,
  channelId,
  open,
  offline,
}: {
  serverId: string;
  channelId: string;
  open: boolean;
  offline: boolean;
}) {
  const { t } = useTranslation();
  const access = useServerAccess(serverId);
  const channel = useStore(homeStore, (s) =>
    s.channels[serverId]?.find((c) => c.id === channelId),
  );
  if (!channel || !access) return null;
  const perms = access.channelPerms(channel);
  if (!channel.task_board_enabled)
    return (
      <View style={styles.center}>
        <Text variant="headline" style={styles.centerText}>
          {t('tasks.boardOff')}
        </Text>
        {hasPermission(perms, Permission.MANAGE_CHANNELS) ? (
          <Button
            variant="secondary"
            label={t('tasks.turnOn')}
            onPress={() =>
              requestTaskScreen({
                screen: 'board-settings',
                serverId,
                channelId,
              })
            }
          />
        ) : (
          <Text
            variant="body-sm"
            color="text-secondary"
            style={styles.centerText}
          >
            {t('tasks.boardOffNoPerm')}
          </Text>
        )}
      </View>
    );
  return (
    <Board
      serverId={serverId}
      channelId={channelId}
      perms={perms}
      open={open}
      offline={offline}
    />
  );
}

function Board({
  serverId,
  channelId,
  perms,
  open,
  offline,
}: {
  serverId: string;
  channelId: string;
  perms: bigint;
  open: boolean;
  offline: boolean;
}) {
  const { t } = useTranslation();
  const client = useQueryClient();
  const meId = useStore(sessionStore, (s) => s.user?.id ?? null);
  const { now, timeZone } = useChatClock();
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  useEffect(() => {
    const id = setTimeout(() => setQ(text.trim()), SEARCH_WAIT_MS);
    return () => clearTimeout(id);
  }, [text]);
  const board = useBoardTasks(channelId, q, open, offline);
  const { held, hold } = useHeldTasks();
  const change = useTaskStatus(hold);
  const [doneOpen, setDoneOpen] = useState(false);
  const [menu, setMenu] = useState<{ task: Task; lifted: Lifted } | null>(null);
  const [removing, setRemoving] = useState<Task | null>(null);
  const [busy, setBusy] = useState(false);
  const canCreate = hasPermission(perms, Permission.CREATE_TASKS);
  const searching = q !== '';
  const add = () => requestTaskScreen({ screen: 'form', serverId, channelId });

  if (!board.tasks)
    return (
      <View style={styles.loading}>
        {Array.from({ length: SKELETON_ROWS }, (_, i) => (
          <View key={i} style={styles.skeletonRow}>
            <Skeleton width={24} height={24} round />
            <View style={styles.skeletonText}>
              <Skeleton width="70%" height={12} />
              <Skeleton width="40%" height={10} />
            </View>
          </View>
        ))}
      </View>
    );

  if (!board.tasks.length && !searching && text === '')
    return (
      <View style={styles.center}>
        <Text variant="headline" style={styles.centerText}>
          {t('tasks.empty')}
        </Text>
        <Text
          variant="body-sm"
          color="text-secondary"
          style={styles.centerText}
        >
          {t('tasks.emptyBody')}
        </Text>
        {canCreate && (
          <Button
            icon={Plus}
            label={t('tasks.addFirst')}
            disabled={offline}
            onPress={add}
          />
        )}
      </View>
    );

  const rows = boardRows({
    tasks: board.tasks,
    held,
    doneCount: board.doneCount,
    doneOpen,
    hasMore: board.hasMore,
    searching,
  });

  const row = (task: Task, lifted = false) => {
    const can = taskAbilities(task, meId, perms);
    const meta = taskMeta(task, now, timeZone);
    const lost = task.assignees.some((a) => !a.can_view);
    return (
      <TaskRow
        title={task.title}
        status={task.status}
        statusLabel={t(
          task.status === 'done' ? 'tasks.reopen' : 'tasks.markDone',
        )}
        meta={meta.kind}
        metaText={metaText(t, meta)}
        people={meFirst(task.assignees, meId).map((a) => ({
          name: a.display_name ?? a.username ?? t('ui.deletedUser'),
          uri: a.avatar?.['128'],
          self: a.id === meId,
        }))}
        unassignedLabel={t('tasks.unassigned')}
        lostAccessLabel={lost ? t('tasks.lostAccess') : undefined}
        lifted={lifted}
        dimmed={offline}
        onToggle={
          can.status && !lifted
            ? () =>
                change(task, task.status === 'done' ? 'todo' : 'done', 'tap')
            : undefined
        }
        onPress={
          lifted
            ? undefined
            : () => requestTaskScreen({ screen: 'detail', taskId: task.id })
        }
        menuLabel={t('tasks.menu')}
        onLongPress={
          lifted
            ? undefined
            : ({ top }) => {
                Vibration.vibrate(10); // C-09: a light buzz as the menu opens
                setMenu({ task, lifted: { top, node: row(task, true) } });
              }
        }
      />
    );
  };

  const menuTask = menu?.task;
  const can = menuTask ? taskAbilities(menuTask, meId, perms) : null;
  const pick = (next: TaskStatus) => () => {
    setMenu(null);
    if (menuTask) change(menuTask, next, 'menu');
  };
  const needsNetwork = offline ? t('chat.needsNetwork') : undefined;

  return (
    <>
      <View style={styles.top}>
        <SearchField
          value={text}
          onChangeText={setText}
          placeholder={t('tasks.search')}
          returnKeyType="search"
        />
        {offline && (
          <Text variant="label" weight="500" color="text-tertiary">
            {t('tasks.offlineSearch')}
          </Text>
        )}
        {canCreate && !searching && text === '' && (
          <>
            <Button
              variant="secondary"
              icon={Plus}
              label={t('tasks.add')}
              disabled={offline}
              onPress={add}
              fullWidth
            />
            {offline && (
              <View style={styles.reason}>
                <Icon as={WifiOff} size="xs" color="text-tertiary" />
                <Text variant="label" color="text-tertiary" style={styles.flex}>
                  {t('tasks.offlineReason')}
                </Text>
              </View>
            )}
          </>
        )}
      </View>
      {searching && !board.tasks.length ? (
        <View style={styles.noMatch}>
          <Text variant="headline" style={styles.centerText}>
            {t('tasks.noMatch', { query: q })}
          </Text>
          <Text
            variant="body-sm"
            color="text-secondary"
            style={styles.centerText}
          >
            {t('tasks.noMatchBody')}
          </Text>
        </View>
      ) : (
        <FlatList
          data={rows}
          keyboardShouldPersistTaps="handled"
          keyExtractor={(r) =>
            r.kind === 'head'
              ? `h:${r.group}`
              : r.kind === 'more'
                ? 'more'
                : r.task.id
          }
          renderItem={({ item }) =>
            item.kind === 'head' ? (
              <GroupHead
                label={t(GROUP_LABEL[item.group], { count: item.count })}
                group={item.group}
                open={item.open}
                onToggle={
                  item.group === 'done' && !searching
                    ? () => setDoneOpen((o) => !o)
                    : undefined
                }
              />
            ) : item.kind === 'more' ? (
              <View style={styles.more}>
                <Button
                  variant="text"
                  label={t('tasks.more')}
                  loading={board.loadingMore}
                  disabled={offline}
                  onPress={board.loadMore}
                />
              </View>
            ) : (
              row(item.task)
            )
          }
        />
      )}
      <ActionSheet
        visible={menu !== null}
        title={menuTask?.title}
        cancel={false}
        lifted={menu?.lifted}
        onDismiss={() => setMenu(null)}
        groups={[
          ...(can?.status
            ? [
                {
                  title: t('tasks.statusGroup'),
                  items: (['todo', 'doing', 'done'] as const).map((s) => ({
                    label: t(
                      s === 'todo'
                        ? 'tasks.statusTodo'
                        : s === 'doing'
                          ? 'tasks.statusDoing'
                          : 'tasks.statusDone',
                    ),
                    icon: STATUS_ICON[s],
                    selected: menuTask?.status === s,
                    disabled: offline,
                    hint: needsNetwork,
                    onPress: pick(s),
                  })),
                },
              ]
            : []),
          {
            items: [
              ...(can?.edit
                ? [
                    {
                      label: t('tasks.edit'),
                      icon: Pencil,
                      onPress: () => {
                        setMenu(null);
                        if (menuTask)
                          requestTaskScreen({
                            screen: 'form',
                            serverId,
                            channelId,
                            taskId: menuTask.id,
                          });
                      },
                    },
                  ]
                : []),
              {
                label: t('tasks.copyLink'),
                icon: Link,
                onPress: () => {
                  setMenu(null);
                  if (menuTask)
                    void Clipboard.setStringAsync(taskLink(menuTask.id)).then(
                      () =>
                        showToast({ icon: Link, message: t('tasks.copied') }),
                    );
                },
              },
              ...(can?.remove
                ? [
                    {
                      label: t('tasks.delete'),
                      icon: Trash2,
                      destructive: true,
                      disabled: offline,
                      hint: needsNetwork,
                      onPress: () => {
                        setMenu(null);
                        setRemoving(menuTask ?? null);
                      },
                    },
                  ]
                : []),
            ],
          },
        ]}
      />
      <Dialog
        visible={removing !== null}
        title={t('tasks.deleteTitle')}
        body={t('tasks.deleteBody')}
        cancel={{ label: t('tasks.cancel'), onPress: () => setRemoving(null) }}
        confirm={{
          label: t('tasks.deleteConfirm'),
          variant: 'danger',
          loading: busy,
          onPress: () => {
            const target = removing;
            if (!target) return;
            setBusy(true);
            void taskRepository
              .remove(target.id)
              .then(() => dropBoardTask(client, target))
              .catch((err: unknown) => failToast(t, err, false))
              .finally(() => {
                setBusy(false);
                setRemoving(null);
              });
          },
        }}
        onDismiss={() => setRemoving(null)}
      />
    </>
  );
}

// "ĐANG LÀM — 1"; Xong folds, its chevron after the label (S-HOME-03, chốt #32).
function GroupHead({
  label,
  group,
  open,
  onToggle,
}: {
  label: string;
  group: BoardGroup;
  open: boolean;
  onToggle?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole={onToggle ? 'button' : 'header'}
      accessibilityState={onToggle ? { expanded: open } : undefined}
      disabled={!onToggle}
      onPress={onToggle}
      style={styles.head}
    >
      <Text variant="label" weight="600" color="text-tertiary">
        {label}
      </Text>
      {group === 'done' && onToggle && (
        <Icon
          as={open ? ChevronDown : ChevronRight}
          size="sm"
          color="text-tertiary"
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  top: {
    paddingHorizontal: space[3],
    paddingTop: space[2],
    paddingBottom: space[1],
    gap: space[2],
  },
  reason: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    minHeight: size.groupTitle,
    paddingTop: space[3],
    paddingBottom: space[1],
    paddingHorizontal: space[3],
  },
  more: { alignItems: 'center', paddingVertical: space[2] },
  center: {
    alignItems: 'center',
    gap: space[2],
    paddingTop: space[5],
    paddingHorizontal: space[3],
  },
  noMatch: { gap: space[1], paddingTop: space[5], paddingHorizontal: space[3] },
  centerText: { textAlign: 'center' },
  loading: { paddingHorizontal: space[3], gap: space[3], paddingTop: space[3] },
  skeletonRow: { flexDirection: 'row', gap: space[2] + space[1] },
  skeletonText: { flex: 1, gap: space[2] },
});

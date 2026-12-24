import { Permission, hasPermission, type Task } from '@nezfocus/shared';
import { ChevronDown, ChevronRight, Plus, WifiOff } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, StyleSheet, Vibration, View } from 'react-native';
import { useStore } from 'zustand';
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
import { Text } from '../../../shared/ui/Text';
import { SearchField } from '../../../shared/ui/TextField';
import { TaskRow } from '../../../shared/ui/TaskRow';
import { useChatClock } from '../../chat/hooks/useChatClock';
import { useNow } from '../../study/hooks/useSolo';
import { useServerAccess } from '../../servers/hooks/useServerAccess';
import { useBoardTasks } from '../hooks/useBoardTasks';
import { useHeldTasks, useTaskStatus } from '../hooks/useTaskStatus';
import { DeleteTaskDialog, TaskMenu, type TaskMenuOpen } from './TaskMenu';
import { metaText } from '../taskText';

const SEARCH_WAIT_MS = 300; // CR-20 #8: search once typing stops for 300 ms
const SKELETON_ROWS = 4; // S-HOME-03 `loading` (chốt #32)

const GROUP_LABEL = {
  doing: 'tasks.groupDoing',
  todo: 'tasks.groupTodo',
  done: 'tasks.groupDone',
} as const;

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
  const meId = useStore(sessionStore, (s) => s.user?.id ?? null);
  const { timeZone } = useChatClock();
  const now = useNow(60_000).getTime(); // a deadline or a timeout can pass while this is open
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
  const [menu, setMenu] = useState<TaskMenuOpen | null>(null);
  const [removing, setRemoving] = useState<Task | null>(null);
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
            : ({ top, left, width }) => {
                Vibration.vibrate(10); // C-09: a light buzz as the menu opens
                setMenu({
                  task,
                  lifted: { top, left, width, node: row(task, true) },
                });
              }
        }
      />
    );
  };

  const menuTask = menu?.task;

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
      <TaskMenu
        open={menu}
        can={menuTask ? taskAbilities(menuTask, meId, perms) : null}
        offline={offline}
        onStatus={(task, next) => change(task, next, 'menu')}
        onEdit={(task) =>
          requestTaskScreen({
            screen: 'form',
            serverId,
            channelId,
            taskId: task.id,
          })
        }
        onDelete={setRemoving}
        onDismiss={() => setMenu(null)}
      />
      <DeleteTaskDialog task={removing} onDismiss={() => setRemoving(null)} />
    </>
  );
}

// "ĐANG LÀM — 1"; Xong folds with its chevron first, like the drawer's categories and S-TASK-01.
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
      {group === 'done' && onToggle && (
        <Icon
          as={open ? ChevronDown : ChevronRight}
          size="sm"
          color="text-tertiary"
        />
      )}
      <Text variant="label" weight="600" color="text-tertiary">
        {label}
      </Text>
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

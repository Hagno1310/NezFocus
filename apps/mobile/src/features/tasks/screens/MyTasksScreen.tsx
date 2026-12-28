import type { Task } from '@nezfocus/shared';
import { useFocusEffect } from '@react-navigation/native';
import {
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Search,
  WifiOff,
} from 'lucide-react-native';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Vibration,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from 'zustand';
import { gatewayStore } from '../../../domain/gateway/gatewayStore';
import { channelPermsIn } from '../../../domain/servers/channelPermissions';
import { homeStore } from '../../../domain/servers/homeStore';
import { sessionStore } from '../../../domain/session/sessionStore';
import {
  allDone,
  myTaskRows,
  taskServers,
  type MyGroup,
} from '../../../domain/tasks/myTaskRows';
import type { BoardGroup } from '../../../domain/tasks/boardRows';
import { taskMeta } from '../../../domain/tasks/taskDates';
import { meFirst, taskAbilities } from '../../../domain/tasks/taskPeople';
import { radius, size, space, useTheme } from '../../../shared/theme';
import { Button, IconButton } from '../../../shared/ui/Button';
import { Skeleton, SystemBanner } from '../../../shared/ui/Feedback';
import { FilterChip } from '../../../shared/ui/FilterChip';
import { Icon } from '../../../shared/ui/Icon';
import { Text } from '../../../shared/ui/Text';
import { SearchField } from '../../../shared/ui/TextField';
import { TaskRow } from '../../../shared/ui/TaskRow';
import { showToast } from '../../../shared/ui/Toast';
import { useChatClock } from '../../chat/hooks/useChatClock';
import { useNow } from '../../study/hooks/useSolo';
import { useServerChannels } from '../../servers/hooks/useServerChannels';
import {
  DeleteTaskDialog,
  TaskMenu,
  type TaskMenuOpen,
} from '../components/TaskMenu';
import { useMyTasks } from '../hooks/useMyTasks';
import { useHeldTasks, useTaskStatus } from '../hooks/useTaskStatus';
import { metaText, whenText } from '../taskText';

const SEARCH_WAIT_MS = 300; // CR-20 #8
const nowMs = () => Date.now();
const SKELETON_ROWS = 6; // S-TASK-01 `loading`
const CHIP_EDGE = space[3]; // `filter-server`: the chosen chip ends 16 from the right edge

const GROUP_LABEL = {
  overdue: 'tasks.mOverdue',
  today: 'tasks.mToday',
  next7Days: 'tasks.mNext7Days',
  later: 'tasks.mLater',
  noDue: 'tasks.mNoDue',
  done: 'tasks.mDone',
  doing: 'tasks.mDoing',
  todo: 'tasks.mTodo',
} as const satisfies Record<MyGroup | BoardGroup, string>;

// S-TASK-01 Việc cần làm, every state and Edge case of spec 05 (REQ-STUDY-08).
export function MyTasksScreen({
  onOpen,
  onEdit,
}: {
  onOpen: (task: Task) => void;
  onEdit: (task: Task) => void;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { top } = useSafeAreaInsets();
  const offline = useStore(gatewayStore, (s) => s.banner === 'offline');
  const meId = useStore(sessionStore, (s) => s.user?.id ?? null);
  const home = useStore(homeStore, (s) => s);
  const { timeZone } = useChatClock();
  const now = useNow(60_000).getTime(); // a deadline or a timeout can pass while this is open
  const [searching, setSearching] = useState(false);
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  useEffect(() => {
    const id = setTimeout(() => setQ(text.trim()), SEARCH_WAIT_MS);
    return () => clearTimeout(id);
  }, [text]);
  const [serverId, setServerId] = useState<string | null>(null);
  const all = useMyTasks(null, '', offline);
  const list = useMyTasks(serverId, q, offline);
  useServerChannels((all.tasks ?? []).map((x) => x.server_id));
  // 05 › Chỉ ghi luật: rows change group only on coming back to the tab or pulling to refresh.
  const [groupNow, setGroupNow] = useState(Date.now);
  useFocusEffect(useCallback(() => setGroupNow(nowMs()), []));
  const [refreshing, setRefreshing] = useState(false);
  const { held, hold } = useHeldTasks();
  const change = useTaskStatus(hold);
  const [doneOpen, setDoneOpen] = useState(false);
  const [menu, setMenu] = useState<TaskMenuOpen | null>(null);
  const [removing, setRemoving] = useState<Task | null>(null);
  const chips = useRef<ComponentRef<typeof ScrollView>>(null);
  const chipAt = useRef(new Map<string, { x: number; width: number }>());
  const [chipsWidth, setChipsWidth] = useState(0);

  const refresh = () => {
    setGroupNow(nowMs());
    setRefreshing(true);
    Promise.all([all.refresh(), list.refresh()])
      .catch(() =>
        showToast({
          icon: CircleAlert,
          message: t('tasks.refreshFailed'),
          action: { label: t('tasks.retry'), onPress: refresh },
        }),
      )
      .finally(() => setRefreshing(false));
  };

  const pull = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={refresh}
      colors={[colors.primary]}
      progressBackgroundColor={colors['surface-1']}
    />
  );

  const closeSearch = () => {
    setSearching(false);
    setText('');
    setQ('');
  };

  const servers = taskServers(
    all.tasks ?? [],
    (home.servers ?? []).map((s) => s.id),
  );
  const pickServer = (id: string | null) => {
    setServerId(id);
    // `filter-server`: scroll just enough for the chosen chip to show whole.
    const at = chipAt.current.get(id ?? '');
    if (at && at.x + at.width + CHIP_EDGE > chipsWidth)
      chips.current?.scrollTo({ x: at.x + at.width + CHIP_EDGE - chipsWidth });
    else chips.current?.scrollTo({ x: 0 });
  };
  const serverName = servers.find((s) => s.id === serverId)?.name;
  const nothingAtAll = all.tasks !== null && all.tasks.length === 0;

  const header = (
    <View style={[styles.header, { paddingTop: top + space[2] }]}>
      {searching ? (
        <>
          <View style={styles.flex}>
            <SearchField
              value={text}
              onChangeText={setText}
              placeholder={t('tasks.search')}
              autoFocus
            />
          </View>
          <Button
            variant="text"
            label={t('tasks.cancel')}
            onPress={closeSearch}
          />
        </>
      ) : (
        <>
          <Text
            variant="title-1"
            accessibilityRole="header"
            style={styles.flex}
          >
            {t('tasks.mineTitle')}
          </Text>
          {!nothingAtAll && (
            <IconButton
              icon={Search}
              label={t('tasks.searchOpen')}
              onPress={() => setSearching(true)}
            />
          )}
        </>
      )}
    </View>
  );

  const above = (
    <>
      {header}
      {offline && (
        <>
          <SystemBanner kind="offline" />
          <View style={styles.reason}>
            <Icon as={WifiOff} size="xs" color="text-tertiary" />
            <Text variant="label" color="text-tertiary" style={styles.flex}>
              {t('tasks.offlineStatus')}
            </Text>
          </View>
        </>
      )}
      {searching && offline && (
        <Text
          variant="label"
          weight="500"
          color="text-tertiary"
          style={styles.offlineSearch}
        >
          {t('tasks.offlineSearch')}
        </Text>
      )}
      {!nothingAtAll && servers.length > 0 && (
        <ScrollView
          ref={chips}
          horizontal
          style={styles.chipBar}
          showsHorizontalScrollIndicator={false}
          onLayout={(e) => setChipsWidth(e.nativeEvent.layout.width)}
          contentContainerStyle={styles.chips}
          keyboardShouldPersistTaps="handled"
        >
          {[{ id: '', name: t('tasks.allServers') }, ...servers].map((s) => (
            <View
              key={s.id}
              onLayout={(e) =>
                chipAt.current.set(s.id, {
                  x: e.nativeEvent.layout.x,
                  width: e.nativeEvent.layout.width,
                })
              }
            >
              <FilterChip
                label={s.name}
                selected={(serverId ?? '') === s.id}
                onPress={() => pickServer(s.id || null)}
              />
            </View>
          ))}
        </ScrollView>
      )}
    </>
  );

  const screen = (body: ReactNode) => (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      {above}
      {body}
      <TaskMenu
        open={menu}
        can={
          menu
            ? taskAbilities(
                menu.task,
                meId,
                channelPermsIn(
                  home,
                  meId,
                  menu.task.server_id,
                  menu.task.channel_id,
                ),
              )
            : null
        }
        offline={offline}
        onStatus={(task, next) => change(task, next, 'menu')}
        onEdit={onEdit}
        onDelete={setRemoving}
        onDismiss={() => setMenu(null)}
      />
      <DeleteTaskDialog task={removing} onDismiss={() => setRemoving(null)} />
    </View>
  );

  if (!list.tasks)
    return screen(
      <View style={styles.loading}>
        {Array.from({ length: SKELETON_ROWS }, (_, i) => (
          <View key={i} style={styles.skeletonRow}>
            <Skeleton width={24} height={24} round />
            <View style={styles.flex}>
              <Skeleton width="70%" height={12} />
              <View style={styles.skeletonGap} />
              <Skeleton width="45%" height={10} />
            </View>
          </View>
        ))}
      </View>,
    );

  if (nothingAtAll && !searching)
    return screen(
      <ScrollView contentContainerStyle={styles.middle} refreshControl={pull}>
        <InlineEmpty title={t('tasks.empty')} body={t('tasks.mineEmptyBody')} />
      </ScrollView>,
    );

  const isSearch = q !== '';
  if (isSearch && !list.tasks.length)
    return screen(
      <InlineEmpty
        title={t('tasks.noMatch', { query: q })}
        body={
          serverName
            ? t('tasks.noMatchIn', { server: serverName })
            : t('tasks.noMatchBody')
        }
      />,
    );

  const rows = myTaskRows({
    tasks: list.tasks,
    held,
    groupNow,
    timeZone,
    doneCount: list.doneCount,
    doneOpen,
    hasMore: list.hasMore,
    searching: isSearch,
  });

  const row = (task: Task, underOverdue = false, lifted = false) => {
    const perms = channelPermsIn(home, meId, task.server_id, task.channel_id);
    const can = taskAbilities(task, meId, perms);
    const meta = taskMeta(task, now, timeZone);
    const line = metaText(t, meta);
    return (
      <TaskRow
        title={task.title}
        status={task.status}
        statusLabel={t(
          task.status === 'done' ? 'tasks.reopen' : 'tasks.markDone',
        )}
        meta={meta.kind}
        // C-12: "{hạn} · {server}"; filtered to one server the name goes (`filter-server`).
        // Under the "Quá hạn" heading the date alone is enough; a screen reader still hears both.
        metaText={
          underOverdue && meta.kind === 'overdue'
            ? whenText(t, meta.when)
            : line
        }
        metaLabel={line}
        place={serverId ? undefined : task.server_name}
        surface="surface-1"
        people={meFirst(task.assignees, meId).map((a) => ({
          name: a.display_name ?? a.username ?? t('ui.deletedUser'),
          uri: a.avatar?.['128'],
          self: a.id === meId,
        }))}
        unassignedLabel={t('tasks.unassigned')}
        lostAccessLabel={
          task.assignees.some((a) => !a.can_view)
            ? t('tasks.lostAccess')
            : undefined
        }
        lifted={lifted}
        dimmed={offline}
        onToggle={
          can.status && !lifted
            ? () =>
                change(task, task.status === 'done' ? 'todo' : 'done', 'tap')
            : undefined
        }
        onPress={lifted ? undefined : () => onOpen(task)}
        menuLabel={t('tasks.menu')}
        onLongPress={
          lifted
            ? undefined
            : ({ top: y }) => {
                Vibration.vibrate(10); // C-09: a light buzz as the menu opens
                setMenu({
                  task,
                  lifted: { top: y, node: row(task, underOverdue, true) },
                });
              }
        }
      />
    );
  };

  return screen(
    <FlatList
      data={rows}
      keyboardShouldPersistTaps="handled"
      refreshControl={pull}
      ListHeaderComponent={
        allDone(rows) && !isSearch ? (
          <InlineEmpty
            title={t('tasks.allDone')}
            body={t('tasks.allDoneBody')}
          />
        ) : undefined
      }
      keyExtractor={(r) =>
        r.kind === 'head'
          ? `h:${r.group}`
          : r.kind === 'more'
            ? 'more'
            : r.task.id
      }
      renderItem={({ item, index }) =>
        item.kind === 'head' ? (
          <GroupHead
            label={t(GROUP_LABEL[item.group])}
            count={item.count}
            danger={item.group === 'overdue'}
            fold={
              item.group === 'done' && !isSearch
                ? { open: item.open, toggle: () => setDoneOpen((o) => !o) }
                : undefined
            }
          />
        ) : item.kind === 'more' ? (
          <View style={[styles.more, { backgroundColor: colors['surface-1'] }]}>
            <Button
              variant="text"
              label={t('tasks.more')}
              loading={list.loadingMore}
              disabled={offline}
              onPress={list.loadMore}
            />
          </View>
        ) : (
          <View
            style={{
              backgroundColor: colors['surface-1'],
              borderColor: colors.border,
              borderTopWidth:
                rows[index - 1]?.kind === 'head' ? size.hairline : 0,
              borderBottomWidth:
                rows[index + 1]?.kind === 'task' ? 0 : size.hairline,
            }}
          >
            {rows[index - 1]?.kind === 'task' && (
              <View
                style={[styles.divider, { backgroundColor: colors.border }]}
              />
            )}
            {row(item.task, item.underOverdue)}
          </View>
        )
      }
      contentContainerStyle={styles.list}
    />,
  );
}

// C-14 `inline`: `headline` + `body-sm`, no mascot (DESIGN.md: never in Việc cần làm).
function InlineEmpty({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.empty}>
      <Text variant="headline" style={styles.center}>
        {title}
      </Text>
      <Text variant="body-sm" color="text-secondary" style={styles.center}>
        {body}
      </Text>
    </View>
  );
}

// Heads its block: "Quá hạn" + count in `danger`; "Đã xong" folds, its chevron last (S-TASK-01).
function GroupHead({
  label,
  count,
  danger,
  fold,
}: {
  label: string;
  count: number;
  danger: boolean;
  fold?: { open: boolean; toggle: () => void };
}) {
  const { colors } = useTheme();
  const color = danger ? 'danger' : 'text-primary';
  return (
    <Pressable
      accessibilityRole={fold ? 'button' : 'header'}
      accessibilityState={fold ? { expanded: fold.open } : undefined}
      disabled={!fold}
      onPress={fold?.toggle}
      style={styles.head}
    >
      <Text variant="headline" color={color}>
        {label}
      </Text>
      <View style={[styles.count, { backgroundColor: colors['surface-3'] }]}>
        <Text variant="label" weight="600" color="text-primary">
          {count}
        </Text>
      </View>
      {fold && (
        <View style={styles.chevron}>
          <Icon
            as={fold.open ? ChevronDown : ChevronRight}
            size="md"
            color="text-secondary"
          />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[3],
    paddingBottom: space[2],
    minHeight: size.header,
  },
  reason: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    paddingHorizontal: space[3],
    paddingTop: space[2],
  },
  offlineSearch: { paddingHorizontal: space[3], paddingTop: space[1] },
  chipBar: { flexGrow: 0 }, // a horizontal ScrollView grows to fill the screen by default
  chips: {
    gap: space[2],
    paddingHorizontal: space[3],
    paddingVertical: space[2],
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingTop: space[4],
    paddingBottom: space[2],
    paddingHorizontal: space[3],
  },
  count: {
    minWidth: 24,
    alignItems: 'center',
    paddingHorizontal: space[2],
    borderRadius: radius.full,
  },
  chevron: { marginLeft: 'auto' },
  // Starts under the title, past the status box.
  divider: {
    height: size.hairline,
    marginLeft: space[3] + 24 + space[2] + space[1],
  },
  list: { paddingBottom: space[4] },
  more: { alignItems: 'center', paddingVertical: space[2] },
  empty: {
    alignItems: 'center',
    gap: space[1],
    paddingTop: space[5],
    paddingBottom: space[3],
    paddingHorizontal: space[3],
  },
  center: { textAlign: 'center' },
  middle: { flexGrow: 1, justifyContent: 'center' },
  loading: { paddingHorizontal: space[3], gap: space[3], paddingTop: space[3] },
  skeletonRow: { flexDirection: 'row', gap: space[2] + space[1] },
  skeletonGap: { height: space[2] },
});

import { TaskStatus, taskLink, type Task } from '@nezfocus/shared';
import * as Clipboard from 'expo-clipboard';
import {
  Circle,
  CircleCheck,
  CircleDot,
  Link,
  LogOut,
  Pencil,
  Trash2,
} from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { taskAbilities } from '../../../domain/tasks/taskPeople';
import { ActionSheet, Dialog, type Lifted } from '../../../shared/ui/Overlay';
import { showToast } from '../../../shared/ui/Toast';
import { failToast, useDeleteTask } from '../hooks/useTaskActions';
import { statusLabel } from '../taskText';

const STATUS_ICON = { todo: Circle, doing: CircleDot, done: CircleCheck };

export type TaskMenuOpen = { task: Task; lifted?: Lifted };

// C-12 "Nhấn giữ hàng" (S-HOME-03 `task-row-menu`, S-TASK-01 `row-menu`): only what the viewer
// may do — TRẠNG THÁI, "Sửa", "Xóa việc" — and "Sao chép link việc" for anyone.
export function TaskMenu({
  open,
  can,
  offline,
  onStatus,
  onEdit,
  onDelete,
  onLeave,
  onDismiss,
}: {
  open: TaskMenuOpen | null;
  can: ReturnType<typeof taskAbilities> | null;
  offline: boolean;
  onStatus: (task: Task, next: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onLeave?: () => void; // S-TASK-02 only
  onDismiss: () => void;
}) {
  const { t } = useTranslation();
  const task = open?.task;
  const needsNetwork = offline ? t('chat.needsNetwork') : undefined;
  const then = (act: (task: Task) => void) => () => {
    onDismiss();
    if (task) act(task);
  };
  return (
    <ActionSheet
      visible={open !== null}
      title={task?.title}
      cancel={false}
      lifted={open?.lifted}
      onDismiss={onDismiss}
      groups={[
        ...(can?.status
          ? [
              {
                title: t('tasks.statusGroup'),
                items: TaskStatus.options.map((s) => ({
                  label: statusLabel(t, s),
                  icon: STATUS_ICON[s],
                  selected: task?.status === s,
                  disabled: offline,
                  hint: needsNetwork,
                  onPress: then((x) => onStatus(x, s)),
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
                    onPress: then(onEdit),
                  },
                ]
              : []),
            {
              label: t('tasks.copyLink'),
              icon: Link,
              onPress: then(
                (x) =>
                  void Clipboard.setStringAsync(taskLink(x.id)).then(() =>
                    showToast({ icon: Link, message: t('tasks.copied') }),
                  ),
              ),
            },
            ...(can?.leave && onLeave
              ? [
                  {
                    label: t('tasks.leave'),
                    icon: LogOut,
                    disabled: offline,
                    hint: needsNetwork,
                    onPress: then(onLeave),
                  },
                ]
              : []),
            ...(can?.remove
              ? [
                  {
                    label: t('tasks.delete'),
                    icon: Trash2,
                    destructive: true,
                    disabled: offline,
                    hint: needsNetwork,
                    onPress: then(onDelete),
                  },
                ]
              : []),
          ],
        },
      ]}
    />
  );
}

// S-TASK-02 `delete-confirm`: "Xóa việc này?"; gone from every list once deleted.
export function DeleteTaskDialog({
  task,
  onDismiss,
  onDeleted,
}: {
  task: Task | null;
  onDismiss: () => void;
  onDeleted?: () => void;
}) {
  const { t } = useTranslation();
  const remove = useDeleteTask();
  const [busy, setBusy] = useState(false);
  return (
    <Dialog
      visible={task !== null}
      title={t('tasks.deleteTitle')}
      body={t('tasks.deleteBody')}
      cancel={{ label: t('tasks.cancel'), onPress: onDismiss }}
      confirm={{
        label: t('tasks.deleteConfirm'),
        variant: 'danger',
        loading: busy,
        onPress: () => {
          if (!task) return;
          setBusy(true);
          void remove(task)
            .then(() => onDeleted?.())
            .catch((err: unknown) => failToast(t, err, false))
            .finally(() => {
              setBusy(false);
              onDismiss();
            });
        },
      }}
      onDismiss={onDismiss}
    />
  );
}

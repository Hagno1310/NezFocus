import type { Task, TaskAssignee, TaskStatus } from '@nezfocus/shared';
import { useQueryClient } from '@tanstack/react-query';
import type { TFunction } from 'i18next';
import { CircleAlert, LogOut, WifiOff, X } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { taskRepository } from '../../../data/tasks';
import {
  addAssignees,
  saveTask,
  withStatus,
  type TaskForm,
} from '../../../domain/tasks/taskChanges';
import { taskFailure } from '../../../domain/tasks/taskFailure';
import { showToast } from '../../../shared/ui/Toast';
import { dropTask, putTask } from './useBoardTasks';
import { refreshHistory } from './useTaskDetail';

export function failToast(t: TFunction, err: unknown, reopening: boolean) {
  switch (taskFailure(err)) {
    case 'max-open':
      // 05 › Edge case "Hoàn tác vướng 500 việc": no undo on this one.
      return showToast({
        icon: CircleAlert,
        message: reopening ? t('tasks.maxOpenReopen') : t('tasks.maxOpen'),
      });
    case 'forbidden':
      return showToast({
        icon: CircleAlert,
        message: t('chat.noLongerAllowed'),
      });
    case 'gone':
      // 40401: deleted, board off or no longer viewable — the API does not say which.
      return showToast({ icon: CircleAlert, message: t('tasks.lostTitle') });
    case 'offline':
      return showToast({ icon: WifiOff, message: t('chat.cannotConnect') });
    default:
      return showToast({
        icon: CircleAlert,
        message: t('chat.somethingWrong'),
      });
  }
}

// Shown at once, the server's copy put back on a refusal with the reason (C-12, DEC-41).
export function useSendStatus() {
  const { t } = useTranslation();
  const client = useQueryClient();
  return useCallback(
    async (task: Task, next: TaskStatus) => {
      putTask(client, withStatus(task, next));
      try {
        const saved = await taskRepository.update(task.id, { status: next });
        putTask(client, saved);
        void refreshHistory(client, task.id);
        return saved;
      } catch (err) {
        putTask(client, task);
        failToast(t, err, task.status === 'done');
        return null;
      }
    },
    [client, t],
  );
}

// S-TASK-02: one change at a time; a refusal tells why and puts the server's copy back.
export function useTaskDetailActions(task: Task) {
  const { t } = useTranslation();
  const client = useQueryClient();
  const sendStatus = useSendStatus();
  const [busy, setBusy] = useState(false);
  const run = async (work: () => Promise<Task | null>, after?: () => void) => {
    if (busy) return;
    setBusy(true);
    try {
      const saved = await work();
      if (saved) {
        putTask(client, saved);
        void refreshHistory(client, task.id);
        after?.();
      }
    } catch (err) {
      putTask(client, task);
      failToast(t, err, false);
    } finally {
      setBusy(false);
    }
  };
  return {
    busy,
    // Chốt #32: no toast here, the segmented control shows it.
    setStatus: (next: TaskStatus) => {
      if (next === task.status || busy) return;
      setBusy(true);
      void sendStatus(task, next).finally(() => setBusy(false));
    },
    take: () => run(() => taskRepository.assign(task.id, '@me')),
    leave: () =>
      run(
        () => taskRepository.unassign(task.id, '@me'),
        () => showToast({ icon: LogOut, message: t('tasks.left') }),
      ),
    removePerson: (a: TaskAssignee) =>
      run(
        () => taskRepository.unassign(task.id, a.id),
        () =>
          showToast({
            icon: X,
            message: t('tasks.removedPerson', {
              name: a.display_name ?? a.username ?? t('tasks.deletedAccount'),
            }),
          }),
      ),
    // Chốt #32: "Xong" saves at once, no Toast.
    addPeople: (ids: readonly string[]) =>
      run(() => addAssignees(taskRepository, task, ids)),
  };
}

export function useSaveTask(channelId: string) {
  const client = useQueryClient();
  return async (old: Task | undefined, form: TaskForm) => {
    const task = await saveTask(taskRepository, channelId, old, form);
    putTask(client, task);
    return task;
  };
}

export function useDeleteTask() {
  const client = useQueryClient();
  return async (task: Task) => {
    await taskRepository.remove(task.id);
    dropTask(client, task);
  };
}

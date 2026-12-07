import type { Task, TaskStatus } from '@nezfocus/shared';
import type { TFunction } from 'i18next';
import { Circle, CircleCheck, CircleDot, RotateCcw } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { playEffect } from '../../../data/phaseAlert';
import { withStatus } from '../../../domain/tasks/taskChanges';
import { showToast } from '../../../shared/ui/Toast';
import { toastDuration } from '../../../shared/ui/toastQueue';
import { useSendStatus } from './useTaskActions';

// C-12: a changed row keeps its group while its toast shows (the toast with "Hoàn tác" lasts 6 s).
const HOLD_MS = toastDuration({
  message: '',
  action: { label: '', onPress: () => {} },
});

export function useHeldTasks() {
  const [held, setHeld] = useState<ReadonlyMap<string, Task>>(new Map());
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const all = timers.current;
    return () => all.forEach(clearTimeout);
  }, []);
  const hold = useCallback((task: Task) => {
    const timer = timers.current.get(task.id);
    if (timer) clearTimeout(timer);
    // The first version stays: an undo inside the 6 s keeps the row where it was.
    setHeld((m) => (m.has(task.id) ? m : new Map(m).set(task.id, task)));
    timers.current.set(
      task.id,
      setTimeout(() => {
        timers.current.delete(task.id);
        setHeld((m) => {
          const next = new Map(m);
          next.delete(task.id);
          return next;
        });
      }, HOLD_MS),
    );
  }, []);
  return { held, hold };
}

const toastOf = (
  t: TFunction,
  from: TaskStatus,
  to: TaskStatus,
  by: 'tap' | 'menu',
) =>
  to === 'done'
    ? { icon: CircleCheck, message: t('tasks.toastDone') }
    : by === 'tap' && from === 'done'
      ? { icon: RotateCcw, message: t('tasks.toastReopened') }
      : to === 'doing'
        ? { icon: CircleDot, message: t('tasks.toastDoing') }
        : { icon: Circle, message: t('tasks.toastTodo') };

// C-12 / DEC-41: sent at once; "Hoàn tác" is one more change back to the status before it.
export function useTaskStatus(hold: (task: Task) => void) {
  const { t } = useTranslation();
  const send = useSendStatus();
  return useCallback(
    (task: Task, next: TaskStatus, by: 'tap' | 'menu') => {
      if (next === task.status) return;
      hold(task);
      if (next === 'done') playEffect('task_done');
      let latest = withStatus(task, next);
      showToast({
        ...toastOf(t, task.status, next, by),
        action: {
          label: t('tasks.undo'),
          onPress: () => {
            hold(task);
            void send(latest, task.status);
          },
        },
      });
      void send(task, next).then((saved) => {
        if (saved) latest = saved;
      });
    },
    [hold, send, t],
  );
}

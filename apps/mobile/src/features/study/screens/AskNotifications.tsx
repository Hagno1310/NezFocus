import { useLastCycle, useStartSolo } from '../hooks/useSolo';
import { notificationPrompt } from '../hooks/useSoloAlerts';
import { NotificationAskView } from '../components/NotificationAsk';

// S-ROOM-09 first-focus before a Solo: explained before the system dialog, once. "Để sau" still
// starts (no dialog).
export function AskNotifications({ onStarted }: { onStarted: () => void }) {
  const cycle = useLastCycle((s) => s.pending ?? s.cycle);
  const start = useStartSolo();
  const go = async (allow: boolean) => {
    await notificationPrompt.answer(allow);
    start.mutate(cycle, { onSettled: onStarted });
  };
  return (
    <NotificationAskView
      kind="first-focus"
      loading={start.isPending}
      onAnswer={(allow) => void go(allow)}
    />
  );
}

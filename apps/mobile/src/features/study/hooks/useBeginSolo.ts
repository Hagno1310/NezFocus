import type { CycleConfig } from '@nezfocus/shared';
import { requestNotificationPermission } from '../notificationPermission';
import { useLastCycle, useStartSolo } from './useSolo';

// "Bắt đầu" from S-STUDY-01 or S-STUDY-03: remember the cycle, S-ROOM-09 the first time, then S-STUDY-02.
export function useBeginSolo(nav: { onOpenSolo: () => void }) {
  const { cycle, set } = useLastCycle();
  const start = useStartSolo();
  // remember = false: never-studied's "Bắt đầu Tập trung 25 phút" keeps the chosen cycle.
  const begin = async (c: CycleConfig = cycle, remember = true) => {
    if (remember) set(c);
    await requestNotificationPermission('first-focus');
    // 40903 (already running elsewhere) still lands on the Solo screen, showing that session.
    start.mutate(c, { onSettled: () => nav.onOpenSolo() });
  };
  return { begin, cycle, setCycle: set, starting: start.isPending };
}

export const FIRST_FOCUS: CycleConfig = { focus_min: 25, short_break_min: 5 };

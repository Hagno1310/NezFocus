import { createStore } from 'zustand/vanilla';
import type { ReportTarget } from './reportForm';

// S-MOD-02: one sheet for the whole app (from S-HOME-04, S-HOME-10, S-HOME-09). `target`
// stays after closing so the sheet keeps its content while it animates out; `opened` starts
// a fresh form each time.
export const reportFormSheet = createStore<{
  target: ReportTarget | null;
  visible: boolean;
  opened: number;
}>(() => ({ target: null, visible: false, opened: 0 }));

export const openReport = (target: ReportTarget) =>
  reportFormSheet.setState((s) => ({
    target,
    visible: true,
    opened: s.opened + 1,
  }));

export const closeReport = () => reportFormSheet.setState({ visible: false });

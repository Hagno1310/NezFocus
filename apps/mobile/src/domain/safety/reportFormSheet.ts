import { createStore } from 'zustand/vanilla';
import type { ReportTarget } from './reportForm';

// `target` outlives closing so the sheet animates out with it; `opened` remounts a fresh form.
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

import { useTranslation } from 'react-i18next';
import type { useLiveCall } from '../hooks/useLiveCall';

// The line under the name: the clock once talking, else "Đang gọi…" / "Đang kết nối…".
export function useCallStatusText(live: ReturnType<typeof useLiveCall>) {
  const { t } = useTranslation();
  if (!live) return '';
  const { text, clock } = live.view.status;
  return text
    ? t(`call.${text}` as 'call.calling', { name: live.peer.name, clock })
    : (clock ?? '');
}

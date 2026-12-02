import { useQuery, useQueryClient } from '@tanstack/react-query';
import { EyeOff } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useStore } from 'zustand';
import { taskRepository } from '../../../data/tasks';
import { homeStore, upsertChannel } from '../../../domain/servers/homeStore';
import { showToast } from '../../../shared/ui/Toast';
import { failToast } from './useTaskActions';

const stateKey = (channelId: string) => ['tasks', 'board-state', channelId];

// S-SET-06 `text` / `taskboard-off` (REQ-STUDY-06 AC6, CR-17 #11): the switch saves at once, no
// question; off with open tasks → Toast "Đã tắt Task Board · n việc chưa xong đã ẩn" + "Hoàn tác",
// and the line under the switch until it is on again or none is left.
export function useTaskBoardSwitch(serverId: string, channelId: string) {
  const { t } = useTranslation();
  const client = useQueryClient();
  const channel = useStore(homeStore, (s) =>
    s.channels[serverId]?.find((c) => c.id === channelId),
  );
  const enabled = !!channel?.task_board_enabled;
  const state = useQuery({
    queryKey: stateKey(channelId),
    queryFn: () => taskRepository.board(channelId),
    enabled: !!channel && !enabled,
  });
  const set = async (next: boolean) => {
    const before = homeStore
      .getState()
      .channels[serverId]?.find((c) => c.id === channelId);
    if (!before) return;
    upsertChannel({ ...before, task_board_enabled: next });
    try {
      const board = await taskRepository.setBoard(channelId, next);
      client.setQueryData(stateKey(channelId), board);
      if (!next && board.hidden_open_count > 0)
        showToast({
          icon: EyeOff,
          message: t('tasks.boardOffToast', { count: board.hidden_open_count }),
          action: { label: t('tasks.undo'), onPress: () => void set(true) },
        });
    } catch (err) {
      upsertChannel(before);
      failToast(t, err, false);
    }
  };
  return {
    enabled,
    hidden: enabled ? 0 : (state.data?.hidden_open_count ?? 0),
    set: (next: boolean) => void set(next),
  };
}

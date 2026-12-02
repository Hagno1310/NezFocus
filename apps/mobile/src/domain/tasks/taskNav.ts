import { createStore } from 'zustand/vanilla';

// Where a task screen is asked from outside the Home stack's own screens: the chat's "Xem việc"
// (CR-20 #4), the Task Board in the drawer. The Home stack opens it and clears the request.
export type TaskNavRequest =
  | { screen: 'detail'; taskId: string } // S-TASK-02
  | { screen: 'form'; serverId: string; channelId: string; taskId?: string } // S-TASK-03
  | { screen: 'board-settings'; serverId: string; channelId: string }; // S-SET-06

export const taskNav = createStore<TaskNavRequest | null>(() => null);

export const requestTaskScreen = (request: TaskNavRequest) =>
  taskNav.setState(request, true);

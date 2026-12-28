import type { PermissionName } from '@nezfocus/shared';

type Flips = Partial<Record<PermissionName, boolean>>;

// S-SET-02 `edit-role`: a save carries the whole bitmap, so saves go one at a time; two at once
// could reach the backend out of order and drop the last switch. Each takes every switch still
// waiting. `save` answers an error or null; `shown` gets the switches not saved yet.
export function createPermissionSwitches<E>() {
  const waiting: Flips = {};
  let queue = Promise.resolve();
  return (
    name: PermissionName,
    on: boolean,
    calls: {
      save: (flips: Flips) => Promise<E | null>;
      shown: (flips: Flips) => void;
      failed: (error: E) => void;
    },
  ) => {
    waiting[name] = on;
    calls.shown({ ...waiting });
    queue = queue.then(async () => {
      if (waiting[name] !== on) return; // flipped again since
      const error = await calls.save({ ...waiting });
      if (waiting[name] === on) delete waiting[name];
      calls.shown({ ...waiting });
      if (error !== null) calls.failed(error);
    });
    return queue;
  };
}

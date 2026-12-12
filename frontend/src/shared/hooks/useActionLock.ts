import { useCallback, useRef } from "react";

/** Serializes async UI actions so only one runs at a time. */
export function useActionLock() {
  const lock = useRef(false);

  const runLocked = useCallback(async <T,>(action: () => Promise<T>): Promise<T | undefined> => {
    if (lock.current) {
      return undefined;
    }
    lock.current = true;
    try {
      return await action();
    } finally {
      lock.current = false;
    }
  }, []);

  return { runLocked };
}

import { useSyncExternalStore } from 'react';

const subscribeNoop = () => () => {};

/**
 * Hydration-safe client check without cascading setState-in-effect renders.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
}

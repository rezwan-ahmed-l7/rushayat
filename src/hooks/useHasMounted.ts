"use client";

import { useSyncExternalStore } from "react";

/**
 * Returns true once the component has mounted on the client.
 *
 * Uses useSyncExternalStore so it is hydration-safe and does
 * not call setState synchronously inside an effect body.
 */
const subscribe = () => () => {};

export function useHasMounted(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
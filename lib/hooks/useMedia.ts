"use client";

import { useSyncExternalStore } from "react";

/** Live media query match. Server snapshot is `fallback` (false by default). */
export function useMedia(query: string, fallback = false) {
  return useSyncExternalStore(
    (cb) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", cb);
      return () => mql.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => fallback,
  );
}

/** Desktop pointer that can hover precisely (custom cursor, magnetic effects). */
export const FINE_POINTER = "(hover: hover) and (pointer: fine)";

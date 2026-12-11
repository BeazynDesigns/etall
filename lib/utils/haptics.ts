/**
 * Light haptic tick for primary OS-posture actions (Addendum A).
 * No-ops where unsupported (iOS Safari) or when the user prefers reduced motion.
 */
export function tick(ms = 8) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if ("vibrate" in navigator) navigator.vibrate(ms);
}

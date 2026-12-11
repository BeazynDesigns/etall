"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const LenisContext = createContext<Lenis | null>(null);

/** Access the Lenis instance (null when reduced motion is on or before mount). */
export const useLenis = () => useContext(LenisContext);

/**
 * Lenis smooth scroll. Disabled entirely under prefers-reduced-motion and
 * re-evaluated live if the OS setting changes. Native touch scrolling is kept
 * on phones (syncTouch off) so the OS posture keeps real momentum and overscroll.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    let instance: Lenis | null = null;

    const start = () => {
      instance = new Lenis({ autoRaf: true, lerp: 0.1, anchors: true });
      setLenis(instance);
    };
    const stop = () => {
      instance?.destroy();
      instance = null;
      setLenis(null);
    };
    const sync = () => (mql.matches ? stop() : start());

    if (!mql.matches) start();
    mql.addEventListener("change", sync);
    return () => {
      mql.removeEventListener("change", sync);
      stop();
    };
  }, []);

  // Route change: jump to the top (Next's own scroll restore doesn't drive Lenis) and re-measure.
  const pathname = usePathname();
  useEffect(() => {
    if (!lenis) return;
    if (!window.location.hash) lenis.scrollTo(0, { immediate: true, force: true });
    lenis.resize();
  }, [pathname, lenis]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}

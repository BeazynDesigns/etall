"use client";

import { useEffect, useState } from "react";

/**
 * "down" once the visitor scrolls down past `threshold`, "up" as soon as they scroll back up.
 * Drives hide-on-scroll for the nav and dock (brief §4.6, §8). rAF-throttled, passive.
 */
export function useScrollDirection({ threshold = 80, tolerance = 6 } = {}) {
  const [state, setState] = useState<{ direction: "up" | "down"; atTop: boolean }>({
    direction: "up",
    atTop: true,
  });

  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - last;
      if (Math.abs(delta) < tolerance) return;
      setState({ direction: delta > 0 && y > threshold ? "down" : "up", atTop: y < 8 });
      last = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [threshold, tolerance]);

  return state;
}

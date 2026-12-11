"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Mounts heavy, below-the-fold interactive sections only when the visitor approaches them,
 * keeping initial hydration light (mobile Total Blocking Time). Reserves height meanwhile.
 */
export function MountWhenNear({
  children,
  minHeight,
  label,
}: {
  children: ReactNode;
  minHeight: string;
  label?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={near ? undefined : { minHeight }}
      aria-label={near ? undefined : label}
      role={near ? undefined : "region"}
    >
      {near ? children : null}
    </div>
  );
}

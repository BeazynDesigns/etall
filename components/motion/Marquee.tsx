"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Infinite marquee (client logos). CSS-driven; pauses on hover and focus, and has a
 * visible pause control because it moves for more than 5 seconds (WCAG 2.2.2).
 * Under reduced motion it's a static, wrapping row.
 */
export function Marquee({
  label,
  children,
  duration = 40,
  className,
}: {
  label: string;
  children: ReactNode;
  duration?: number;
  className?: string;
}) {
  const [paused, setPaused] = useState(false);

  return (
    <div className={cn("group/marquee relative", className)} role="region" aria-label={label}>
      <div className="marquee-viewport overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        <div
          className="marquee-track flex w-max"
          data-paused={paused || undefined}
          style={{ ["--marquee-duration" as string]: `${duration}s` }}
        >
          <ul className="flex shrink-0 items-center gap-(--marquee-gap) pr-(--marquee-gap)">{children}</ul>
          <ul
            className="marquee-clone flex shrink-0 items-center gap-(--marquee-gap) pr-(--marquee-gap)"
            aria-hidden="true"
            inert
          >
            {children}
          </ul>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        className="marquee-control absolute -top-12 right-0 flex min-h-11 items-center gap-2 rounded-pill px-3 label-mono text-muted hover:text-fg"
      >
        {paused ? "Play" : "Pause"}
        <span className="sr-only"> logo marquee</span>
      </button>
    </div>
  );
}

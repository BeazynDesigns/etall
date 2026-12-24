"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils/cn";

/** One reindeer, facing right (≈60×40). The lead one gets the red nose. */
function Reindeer({ x, y, lead, phase }: { x: number; y: number; lead?: boolean; phase: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="bz-gallop" style={{ animationDelay: phase }}>
        <ellipse cx="26" cy="24" rx="15" ry="7.5" />
        <path d="M36 21C40 16 42 12 45 9L52 9.5C54 10 54 12.5 52 13L47 14C44 17 42 21 40 24Z" />
        <path d="M45 9L43 5.5L47.5 8Z" />
        <path d="M11 21L6.5 18L10 23.5Z" />
        <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path strokeWidth="1.3" d="M46 8C45 4 44 2 41 1M44.6 4.6L41.6 5.2M48 8.5C49 5 50 3 53 1.5M49.6 5L52.6 6" />
          <path strokeWidth="2.4" className="bz-legs-a" d="M37 28L42 35.5L46 36.5M16 28L10 35L7 34" />
          <path strokeWidth="2.4" className="bz-legs-b" d="M34 29L37 38M19 29L15.5 38" />
        </g>
        {lead && (
          <>
            <circle cx="53.4" cy="11.2" r="4.5" fill="#ff4b3e" opacity=".28" className="bz-nose-glow" />
            <circle cx="53.4" cy="11.2" r="1.9" fill="#ff4b3e" />
          </>
        )}
      </g>
    </g>
  );
}

/**
 * Santa's sleigh: a silhouette that crosses the top of the screen once, with a twinkling trail,
 * like the moon-shot in the films. Ink on light pages, warm white with a glow on dark ones.
 * It flies in the band between the header and the page's first line, so it never crosses text.
 */
export function Sleigh() {
  const [dark, setDark] = useState<boolean | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // What's under the flight path?
    let isDark = false;
    for (const el of document.elementsFromPoint(window.innerWidth / 2, window.innerHeight * 0.2)) {
      const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
      if (!m || (m[3] !== undefined && Number(m[3]) < 0.5)) continue;
      const [r, g, b] = m.slice(0, 3).map(Number);
      isDark = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.5;
      break;
    }
    queueMicrotask(() => setDark(isDark));
  }, []);

  if (dark === null || done) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-[calc(var(--safe-top)+3.6rem)] z-30 h-14 overflow-hidden md:top-[4.4rem] md:h-24">
      <div className="bz-flight absolute top-0 left-0" onAnimationEnd={() => setDone(true)}>
        <div className="bz-bob relative">
          {/* the trail: stardust that twinkles out behind the runners */}
          <div className="absolute top-[58%] right-[86%] h-6 w-[min(42vw,520px)]">
            {Array.from({ length: 18 }, (_, i) => (
              <span
                key={i}
                className={cn("bz-dust absolute rounded-full", dark ? "bg-[#ffe7a8]" : "bg-signal-magenta")}
                style={{
                  right: `${(i / 18) * 100}%`,
                  top: `${50 + Math.sin(i * 1.7) * 38}%`,
                  width: `${2 + ((i * 7) % 3)}px`,
                  height: `${2 + ((i * 7) % 3)}px`,
                  animationDelay: `${(i * 0.09).toFixed(2)}s`,
                  opacity: 1 - i / 22,
                }}
              />
            ))}
          </div>
          <svg
            viewBox="0 0 260 72"
            className={cn(
              "w-[150px] md:w-[260px]",
              dark ? "text-[#f6efe2] drop-shadow-[0_0_10px_rgba(255,214,140,.45)]" : "text-ink/85",
            )}
            fill="currentColor"
          >
            {/* sleigh, Santa and his sack */}
            <g transform="translate(0 16)">
              <path d="M16 30C14 20 18 12 26 12C28 8 32 8 31 13C35 16 36 24 34 30Z" />
              <path d="M30 30C30 18 36 12 44 12C52 12 56 20 56 30Z" />
              <circle cx="46" cy="9" r="5" />
              <path d="M41 7C42 0 50-2 54 4L57.5 8.5L51 6Z" />
              <circle cx="57.6" cy="8.8" r="1.9" />
              <path d="M14 30H62C70 30 74 24 76 18H80C79 30 72 42 58 42H22C14 42 10 36 10 30Z" />
              <path d="M10 30C6 22 8 14 16 14C14 20 14 26 18 30Z" />
              <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M8 50H70C80 50 86 44 84 36M24 42L22 50M54 42L56 50" />
                <path strokeWidth="1.6" d="M51 20L63 18" />
              </g>
            </g>
            {/* reins */}
            <path
              d="M79 34Q102 42 122 40M146 40Q170 42 190 38"
              fill="none"
              stroke="currentColor"
              strokeWidth=".9"
              opacity=".7"
            />
            <Reindeer x={110} y={18} phase="-.18s" />
            <Reindeer x={186} y={14} lead phase="0s" />
          </svg>
        </div>
      </div>
    </div>
  );
}

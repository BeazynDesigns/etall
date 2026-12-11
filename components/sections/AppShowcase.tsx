"use client";

import NextImage, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils/cn";

export type AppSlide = {
  name: string;
  line: string;
  href: string;
  src: StaticImageData;
  alt: string;
};

const INTERVAL = 3600;

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (cb: () => void) => {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * Apps we've shipped, in a phone line-up that advances on its own (Apple-style carousel).
 * Auto-play pauses on hover, on keyboard focus, off-screen, in background tabs and with the
 * pause button (WCAG 2.2.2). With reduced motion it never auto-plays; dots and arrows still work.
 */
export function AppShowcase({ slides, className }: { slides: AppSlide[]; className?: string }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  // Server render assumes calm (no auto-play) until the browser says otherwise.
  const calm = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(REDUCE).matches,
    () => true,
  );
  const root = useRef<HTMLElement>(null);
  const n = slides.length;

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  const running = !paused && !hovered && visible && !calm && n > 1;
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setActive((a) => (a + 1) % n);
    }, INTERVAL);
    return () => window.clearInterval(id);
  }, [running, n]);

  if (!n) return null;
  const go = (i: number) => setActive(((i % n) + n) % n);
  const current = slides[active];

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label="Apps we've shipped"
      className={cn("relative", className)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setHovered(false);
      }}
    >
      <div className="relative h-[30rem] overflow-hidden rounded-card studio-light md:h-[38rem]">
        {/* Soft brand glow behind the active phone */}
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 size-[26rem] -translate-1/2 rounded-full bg-signal opacity-15 blur-3xl"
        />
        <ul className="absolute inset-0">
          {slides.map((s, i) => {
            // Shortest signed distance on a ring, so the line-up wraps smoothly.
            let d = i - active;
            if (d > n / 2) d -= n;
            if (d < -n / 2) d += n;
            const abs = Math.abs(d);
            return (
              <li
                key={s.name}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${n}: ${s.name}`}
                aria-hidden={d !== 0}
                inert={d !== 0}
                className="app-slide absolute top-1/2 left-1/2 h-[82%] w-[min(46%,15rem)] md:w-[17rem]"
                style={{
                  transform: `translate(-50%, -50%) translateX(${d * 78}%) scale(${d === 0 ? 1 : 0.8})`,
                  opacity: abs > 1 ? 0 : d === 0 ? 1 : 0.45,
                  filter: d === 0 ? "none" : "saturate(0.6)",
                  zIndex: 10 - abs,
                }}
              >
                <NextImage
                  src={s.src}
                  alt={s.alt}
                  fill
                  sizes="(min-width: 768px) 272px, 46vw"
                  className="object-contain studio-shadow"
                />
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          onClick={() => go(active - 1)}
          aria-label="Previous app"
          className="absolute top-1/2 left-3 z-20 grid size-11 -translate-y-1/2 pressable place-items-center rounded-full material md:left-6"
        >
          <span aria-hidden="true">‹</span>
        </button>
        <button
          type="button"
          onClick={() => go(active + 1)}
          aria-label="Next app"
          className="absolute top-1/2 right-3 z-20 grid size-11 -translate-y-1/2 pressable place-items-center rounded-full material md:right-6"
        >
          <span aria-hidden="true">›</span>
        </button>
      </div>

      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div aria-live={running ? "off" : "polite"} className="min-h-16">
          <p className="text-h3">{current.name}</p>
          <p className="text-body text-muted">
            {current.line}{" "}
            <Link href={current.href} className="font-medium text-accent hover:underline">
              See the project <span aria-hidden="true">›</span>
            </Link>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1" role="group" aria-label="Choose an app">
            {slides.map((s, i) => (
              <button
                key={s.name}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show ${s.name}`}
                aria-current={i === active ? "true" : undefined}
                className="grid size-11 place-items-center"
              >
                <span
                  className={cn(
                    "block h-2 rounded-full transition-all duration-500 ease-out-expo",
                    i === active ? "w-6 bg-fg" : "w-2 bg-fg/25",
                  )}
                />
              </button>
            ))}
          </div>
          {!calm && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              className="grid size-11 pressable place-items-center rounded-full bg-fg/[0.06] hover:bg-fg/10"
            >
              {paused ? (
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
                  <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
                </svg>
              ) : (
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
                  <path d="M4 2.5h3v11H4zm5 0h3v11H9z" fill="currentColor" />
                </svg>
              )}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

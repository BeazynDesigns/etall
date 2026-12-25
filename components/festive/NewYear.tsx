"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { Fireworks } from "./fireworks";

/** How long the midnight show runs (keep in step with .bz-ny-* in globals.css). */
export const SHOW_MS = 7400;

/** Is the page behind (x, y) light? Ignores transparent layers and the given canvas. */
function lightBehind(x: number, y: number, skip: Element | null) {
  const lum = (c: string) => {
    const m = c.match(/[\d.]+/g);
    if (!m || (m[3] !== undefined && Number(m[3]) < 0.5)) return null;
    const [r, g, b] = m.slice(0, 3).map(Number);
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  };
  for (const el of document.elementsFromPoint(x, y)) {
    if (el === skip) continue;
    const l = lum(getComputedStyle(el).backgroundColor);
    if (l !== null) return l > 0.55;
  }
  return false;
}

/**
 * The sky: ambient fireworks every few seconds, a fall of gold glitter, the midnight show when
 * `show` ticks up and a quick salvo when `salvo` does. The canvas never takes the pointer; during
 * the show it lifts above the veil so the bursts light up the dark.
 */
export function NewYearSky({ show, salvo }: { show: number; salvo: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Fireworks | null>(null);
  const [lifted, setLifted] = useState(false);
  const liftedRef = useRef(false);

  useEffect(() => {
    const cv = ref.current!;
    const fw = new Fireworks(cv);
    engine.current = fw;
    fw.ambient = true;
    fw.glitter = true;
    const sample = () => {
      fw.dark = liftedRef.current || !lightBehind(window.innerWidth / 2, window.innerHeight * 0.3, cv);
    };
    sample();
    const sampler = setInterval(sample, 600);
    const onResize = () => fw.resize();
    const onVis = () => (document.hidden ? fw.stop() : fw.start());
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVis);
    fw.start();
    return () => {
      fw.stop();
      clearInterval(sampler);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      engine.current = null;
    };
  }, []);

  useEffect(() => {
    const fw = engine.current;
    if (!show || !fw) return;
    liftedRef.current = true;
    fw.dark = true;
    fw.ambient = false;
    fw.show();
    const on = setTimeout(() => setLifted(true), 0);
    const off = setTimeout(() => {
      liftedRef.current = false;
      fw.ambient = true;
      setLifted(false);
    }, SHOW_MS);
    return () => [on, off].forEach(clearTimeout);
  }, [show]);

  useEffect(() => {
    if (salvo) engine.current?.salvo();
  }, [salvo]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 size-full animate-[bz-fade-in_1.2s_ease-out_both]",
        lifted ? "z-[71]" : "z-30",
      )}
    />
  );
}

/** The veil and the year, for the midnight show. The fireworks burst between the two. */
export function NewYearShow({ year, onDone }: { year: number; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, SHOW_MS);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onDone();
    window.addEventListener("keydown", esc);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", esc);
    };
  }, [onDone]);

  const digits = String(year).split("");
  return (
    <>
      <div aria-hidden="true" className="bz-ny-veil pointer-events-none fixed inset-0 z-[70]" />
      <div
        role="status"
        className="bz-ny-copy pointer-events-none fixed inset-0 z-[72] grid place-items-center px-6 text-center text-white"
      >
        <div>
          <p className="bz-ny-in label-mono tracking-[.3em] text-white/70 uppercase" style={{ "--d": ".35s" } as React.CSSProperties}>
            Happy New Year
          </p>
          <p className="relative mt-3 font-display text-[clamp(6.5rem,30vw,22rem)] leading-[.86] font-semibold tracking-[-.05em]">
            <span className="sr-only">{year}</span>
            {digits.map((d, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="bz-ny-in relative inline-block"
                style={{ "--d": `${0.55 + i * 0.13}s` } as React.CSSProperties}
              >
                <span className="bz-ny-shine absolute inset-0 opacity-70 blur-2xl">{d}</span>
                <span className="bz-ny-shine relative">{d}</span>
              </span>
            ))}
          </p>
          <p className="bz-ny-in mt-5 text-lead text-white/80" style={{ "--d": "1.4s" } as React.CSSProperties}>
            From all of us at Beazyn. Let’s make it a big one.
          </p>
        </div>
      </div>
    </>
  );
}

/**
 * The run up to midnight: a quiet pill for the last minute, then the last ten seconds full screen.
 * Calls onZero on the stroke of midnight.
 */
export function NewYearCountdown({ target, year, onZero }: { target: number; year: number; onZero: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const fired = useRef(false);

  useEffect(() => {
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= target && !fired.current) {
        fired.current = true;
        onZero();
      }
    }, 100);
    return () => clearInterval(id);
  }, [target, onZero]);

  const left = Math.max(0, Math.ceil((target - now) / 1000));
  if (left <= 0) return null;
  if (left > 10)
    return (
      <p
        role="timer"
        className="fixed top-[calc(var(--safe-top)+4.5rem)] left-1/2 z-40 -translate-x-1/2 animate-[bz-fade-in_.6s_ease-out_both] rounded-pill material px-4 py-2 text-small font-medium whitespace-nowrap tabular-nums shadow-dock md:top-[5.25rem]"
      >
        {year} in {left}s
      </p>
    );
  return (
    <>
      <div aria-hidden="true" className="bz-ny-veil-in pointer-events-none fixed inset-0 z-[70]" />
      <div role="timer" aria-live="assertive" className="pointer-events-none fixed inset-0 z-[72] grid place-items-center text-center text-white">
        <div>
          <p className="label-mono tracking-[.3em] text-white/60 uppercase">{year} in</p>
          <p
            key={left}
            className="bz-ny-tick bz-ny-shine mt-2 font-display text-[clamp(8rem,34vw,26rem)] leading-[.85] font-semibold tracking-[-.05em] tabular-nums"
          >
            {left}
          </p>
        </div>
      </div>
    </>
  );
}

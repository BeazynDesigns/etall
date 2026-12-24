"use client";

import { useEffect, useRef, useState } from "react";
import { FESTIVE_OFF_KEY } from "@/lib/season";
import { cn } from "@/lib/utils/cn";
import { Sleigh } from "./Sleigh";

/**
 * Festive layer: light snowfall, Santa's sleigh crossing once a visit, and a snowflake button to
 * turn it all off (remembered for the season). Never blocks the page: the canvas ignores the
 * pointer, pauses in a hidden tab and stays still under reduced motion or Save-Data.
 */
export default function FestiveLayer() {
  const [off, setOff] = useState<boolean | null>(null);
  const [calm, setCalm] = useState(false);
  const [greet, setGreet] = useState(false);
  const [flight, setFlight] = useState(0);

  useEffect(() => {
    const isOff = localStorage.getItem(FESTIVE_OFF_KEY) === "1";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    queueMicrotask(() => {
      setOff(isOff);
      setCalm(reduce || !!saveData);
    });
    if (isOff || reduce) return;
    // Once a visit: a greeting, then the sleigh.
    if (sessionStorage.getItem("bz-festive-seen")) return;
    const a = setTimeout(() => setGreet(true), 2200);
    const b = setTimeout(() => {
      sessionStorage.setItem("bz-festive-seen", "1");
      setFlight((n) => n + 1);
    }, 3800);
    const c = setTimeout(() => setGreet(false), 7600);
    return () => [a, b, c].forEach(clearTimeout);
  }, []);

  const toggle = () => {
    const next = !off;
    setOff(next);
    localStorage.setItem(FESTIVE_OFF_KEY, next ? "1" : "0");
    if (!next && !calm) {
      setGreet(true);
      setFlight((n) => n + 1);
      setTimeout(() => setGreet(false), 4200);
    } else setGreet(false);
  };

  if (off === null) return null;
  return (
    <>
      {!off && !calm && <Snow />}
      {!off && !calm && flight > 0 && <Sleigh key={flight} />}
      <div
        className={cn(
          "fixed right-3 bottom-[calc(var(--safe-bottom)+5.75rem)] z-40 flex items-center gap-2",
          "md:right-6 md:bottom-[5.5rem]",
        )}
      >
        <p
          aria-live="polite"
          className={cn(
            "pointer-events-none rounded-pill material px-4 py-2.5 text-small font-medium whitespace-nowrap shadow-dock",
            "transition-[opacity,translate] duration-500 ease-out-expo",
            greet ? "translate-x-0 opacity-100" : "translate-x-2 opacity-0",
          )}
        >
          {greet && !off ? "Season’s greetings from Beazyn" : ""}
        </p>
        <button
          type="button"
          onClick={toggle}
          aria-pressed={!off}
          aria-label={off ? "Turn the festive effects on" : "Turn the festive effects off"}
          title={off ? "Let it snow" : "Stop the snow"}
          className="group relative grid size-11 pressable place-items-center rounded-full material shadow-dock"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={cn(
              "size-5 transition-[rotate,opacity] duration-700 ease-out-expo group-hover:rotate-60",
              off && "opacity-40",
            )}
            fill="none"
            stroke={off ? "currentColor" : "url(#bz-flake)"}
            strokeWidth="1.6"
            strokeLinecap="round"
          >
            <defs>
              <linearGradient id="bz-flake" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#FCAA1D" />
                <stop offset=".6" stopColor="#D51F76" />
                <stop offset="1" stopColor="#A7028A" />
              </linearGradient>
            </defs>
            <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.5 3.8L12 6l2.5-2.2M9.5 20.2L12 18l2.5 2.2M3.6 10.4l3.3-.9-.8-3.3M20.4 13.6l-3.3.9.8 3.3M3.6 13.6l3.3.9-.8 3.3M20.4 10.4l-3.3-.9.8-3.3" />
          </svg>
          {off && <span aria-hidden="true" className="absolute h-px w-6 rotate-45 bg-current opacity-50" />}
        </button>
      </div>
    </>
  );
}

/** Soft snowfall on a canvas: white over dark sections, icy blue over light ones. */
function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    let W = 0;
    let H = 0;
    let dpr = 1;
    type Flake = { x: number; y: number; r: number; v: number; ph: number; sw: number; a: number };
    let flakes: Flake[] = [];
    const make = (y?: number): Flake => {
      const r = 0.7 + Math.random() ** 2 * 2.3; // mostly small, a few big ones (depth)
      return {
        x: Math.random() * W,
        y: y ?? Math.random() * H,
        r,
        v: 14 + r * 15 + Math.random() * 8,
        ph: Math.random() * Math.PI * 2,
        sw: 0.4 + Math.random() * 0.9,
        a: 0.35 + Math.random() * 0.5,
      };
    };
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      const want = Math.min(130, Math.round((W * H) / 13000));
      flakes = Array.from({ length: want }, () => make());
    };
    resize();
    window.addEventListener("resize", resize);

    // What's behind the snow? Sample the page under the middle of the screen now and then.
    let light = false;
    const lum = (c: string) => {
      const m = c.match(/[\d.]+/g);
      if (!m || (m[3] !== undefined && Number(m[3]) < 0.5)) return null;
      const [r, g, b] = m.slice(0, 3).map(Number);
      return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    };
    const sample = () => {
      for (const el of document.elementsFromPoint(W / 2, H * 0.55)) {
        if (el === cv) continue;
        const l = lum(getComputedStyle(el).backgroundColor);
        if (l !== null) {
          light = l > 0.55;
          return;
        }
      }
      light = lum(getComputedStyle(document.body).backgroundColor) !== null;
    };
    sample();
    const sampler = setInterval(sample, 700);

    // The pointer parts the snow a little.
    const mouse = { x: -999, y: -999 };
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0;
    let last = performance.now();
    let tint = light ? 1 : 0;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      tint += ((light ? 1 : 0) - tint) * Math.min(1, dt * 3);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      // white (255,255,255) on dark → icy blue (150,178,214) on light
      const R = Math.round(255 - 105 * tint);
      const G = Math.round(255 - 77 * tint);
      const B = Math.round(255 - 41 * tint);
      for (const f of flakes) {
        f.y += f.v * dt;
        f.ph += f.sw * dt;
        f.x += Math.sin(f.ph) * 12 * dt + 4 * dt;
        const dx = f.x - mouse.x;
        const dy = f.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 9000) {
          const k = (1 - d2 / 9000) * 60 * dt;
          f.x += (dx / Math.sqrt(d2 + 1)) * k;
          f.y += (dy / Math.sqrt(d2 + 1)) * k * 0.5;
        }
        if (f.y > H + 6) Object.assign(f, make(-6));
        if (f.x > W + 6) f.x = -6;
        if (f.x < -6) f.x = W + 6;
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.8);
        const alpha = f.a * (light ? 0.75 : 1);
        g.addColorStop(0, `rgba(${R},${G},${B},${alpha})`);
        g.addColorStop(1, `rgba(${R},${G},${B},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    const start = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    start();

    return () => {
      stop();
      clearInterval(sampler);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 size-full animate-[bz-fade-in_2s_ease-out_both]"
    />
  );
}

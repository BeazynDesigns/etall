"use client";

import { useEffect, useRef } from "react";

/** Soft snowfall on a canvas: white over dark sections, icy blue over light ones. */
export function Snow() {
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

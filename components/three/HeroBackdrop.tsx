"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils/cn";

const SignalRibbon = dynamic(() => import("./SignalRibbon"), { ssr: false });

/** Can this device afford the WebGL ribbon? (brief §8: skip on Save-Data or deviceMemory < 4) */
export function canRunWebGL() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false;
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl") as WebGLRenderingContext | null) ?? null;
    if (!gl) return false;
    // Software rendering (no GPU) would burn the CPU every frame: use the static ribbon.
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(
      info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
    );
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|software|basic render/i.test(renderer);
  } catch {
    return false;
  }
}

/**
 * Static gradient ribbon first (part of the first paint, never blocks LCP), then the
 * WebGL ribbon fades in once the browser is idle, if the device can afford it.
 */
export function HeroBackdrop() {
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => requestAnimationFrame(() => setReady(true)), []);

  useEffect(() => {
    if (!canRunWebGL()) return;
    const start = () => setLoad(true);
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine) {
      // Phones: start on the first scroll or touch, so first load stays light.
      const once = () => {
        start();
        window.removeEventListener("scroll", once);
        window.removeEventListener("touchstart", once);
      };
      window.addEventListener("scroll", once, { passive: true, once: true });
      window.addEventListener("touchstart", once, { passive: true, once: true });
      return () => {
        window.removeEventListener("scroll", once);
        window.removeEventListener("touchstart", once);
      };
    }
    // Desktop: once the browser is idle (Safari has no requestIdleCallback).
    const hasIdle = "requestIdleCallback" in window;
    const id = hasIdle
      ? window.requestIdleCallback(start, { timeout: 2500 })
      : window.setTimeout(start, 1200);
    return () => (hasIdle ? window.cancelIdleCallback(id) : window.clearTimeout(id));
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <StaticRibbon className={cn("transition-opacity duration-1000", ready && "opacity-0")} />
      {load && (
        <div
          className={cn(
            "absolute inset-0 opacity-0 transition-opacity duration-[1400ms] ease-out-expo",
            ready && "opacity-100",
          )}
        >
          <SignalRibbon onReady={onReady} />
        </div>
      )}
      {/* Keep the headline legible over the ribbon */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_0%,transparent_45%,var(--color-ink)_92%)]" />
    </div>
  );
}

/** CSS/SVG fallback: the same ribbon, frozen. Used for reduced motion, low-power devices and first paint. */
export function StaticRibbon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      className={cn("absolute inset-0 size-full", className)}
    >
      <defs>
        <linearGradient id="hero-ribbon" x1="0" x2="1">
          <stop offset="0" stopColor="#FCAA1D" />
          <stop offset=".4" stopColor="#EF524D" />
          <stop offset=".7" stopColor="#D51F76" />
          <stop offset="1" stopColor="#A7028A" />
        </linearGradient>
        <filter id="hero-blur" x="-10%" y="-50%" width="120%" height="200%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>
      <g filter="url(#hero-blur)" opacity=".9">
        <path
          d="M-100 520 C 300 330, 600 700, 900 480 S 1500 380, 1700 560"
          fill="none"
          stroke="url(#hero-ribbon)"
          strokeWidth="70"
          strokeLinecap="round"
        />
        <path
          d="M-100 610 C 320 430, 640 780, 940 560 S 1500 470, 1700 650"
          fill="none"
          stroke="url(#hero-ribbon)"
          strokeWidth="34"
          strokeLinecap="round"
          opacity=".6"
        />
        <path
          d="M-100 430 C 280 260, 620 610, 880 400 S 1480 300, 1700 470"
          fill="none"
          stroke="url(#hero-ribbon)"
          strokeWidth="22"
          strokeLinecap="round"
          opacity=".45"
        />
      </g>
    </svg>
  );
}

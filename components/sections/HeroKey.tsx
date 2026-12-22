"use client";

import NextImage, { type StaticImageData } from "next/image";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { W } from "@/lib/content/portfolio-images";
import { MARK, MARK_GRADIENT } from "@/lib/brand/logo-paths";
import { cn } from "@/lib/utils/cn";
import { canRunWebGL } from "@/components/three/HeroBackdrop";

type Pillar = "Brand" | "Exposure" | "Technology";
const PILLARS: Pillar[] = ["Brand", "Exposure", "Technology"];

/** Real work behind each door, cycled Brand → Exposure → Technology. */
const MOMENTS: { pillar: Pillar; client: string; src: StaticImageData; pos?: string }[] = [
  { pillar: "Brand", client: "Dakore Homes", src: W["dakore-homes"]["team-photo"], pos: "50% 30%" },
  { pillar: "Exposure", client: "Elax Table Water", src: W["elax-water"].social, pos: "88% 50%" },
  {
    pillar: "Technology",
    client: "Hallelujah Challenge",
    src: W["hallelujah-challenge"]["app-pair"],
    pos: "30% 50%",
  },
  { pillar: "Brand", client: "RRS Lagos", src: W["rrs-lagos"].fleet, pos: "38% 50%" },
  {
    pillar: "Exposure",
    client: "Gaius · Jesus Everywhere",
    src: W["music-promotion"]["jesus-everywhere"],
    pos: "40% 50%",
  },
  { pillar: "Technology", client: "Qube Microfinance Bank", src: W["qube-mfb"].app, pos: "50% 40%" },
];

const INTERVAL = 3200;
/** When the SVG key has turned and the keyhole lights up (ms after the start, --hk-d). */
const UNLOCK = 3450;

/* 3D key geometry, in keyhole heights (h) relative to the keyhole box: the canvas spans
   (-1.15h, -0.45h) to (0.25h, 0.65h); the tip sits just inside the hole at (0.0625h, 0.27h). */
const K3D = { left: -1.15, top: -0.45, w: 1.4, h: 1.1, tipX: 0.0625, tipY: 0.27, len: 0.8, angle: 25 };

const BeazynKey3D = dynamic(() => import("@/components/three/BeazynKey3D"), { ssr: false });

/** The 3D key only where it is cheap and visible: desktop, fine pointer, motion on, real GPU. */
function want3D() {
  return (
    window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    canRunWebGL()
  );
}

/**
 * The hero's signature (after the Keystone pitch's opening): a key whose bow is the Beazyn "b"
 * assembles itself, turns in a keyhole and lights up the work behind it. Capable desktops get the
 * key in 3D (three.js, loaded after first paint); everyone else gets the SVG key (.hk-* CSS).
 */
export function HeroKey() {
  const [i, setI] = useState(0);
  const [three, setThree] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [delay, setDelay] = useState(0.25);
  const tilt = useRef<HTMLDivElement>(null);
  const unlock = useCallback(() => setUnlocked(true), []);

  // Pick the key, and unlock on the SVG key's timeline (the 3D key reports its own turn).
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = document.querySelector(".intro:not([data-skip])") ? 1700 : 250; // = --hk-d
    const use3D = want3D();
    const id = window.setTimeout(
      () => {
        if (!use3D) unlock();
      },
      reduced ? 0 : d + UNLOCK,
    );
    // Safety net: never leave the keyhole dark if the 3D key is slow or fails.
    const safety = window.setTimeout(unlock, d + 9000);
    queueMicrotask(() => {
      setDelay(d / 1000);
      setThree(use3D);
    });
    return () => {
      window.clearTimeout(id);
      window.clearTimeout(safety);
    };
  }, [unlock]);

  // Cycle the keyhole once it is unlocked; stop when the tab is hidden or motion is reduced.
  useEffect(() => {
    if (!unlocked || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const next = () => {
      if (!document.hidden) setI((v) => (v + 1) % MOMENTS.length);
    };
    let id: number | undefined;
    const start = window.setTimeout(() => {
      next();
      id = window.setInterval(next, INTERVAL);
    }, 2800);
    return () => {
      window.clearTimeout(start);
      if (id) window.clearInterval(id);
    };
  }, [unlocked]);

  // The SVG key leans toward the pointer (fine pointers only).
  useEffect(() => {
    const el = tilt.current;
    if (three || !el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        el.style.setProperty("--hk-ry", `${x * 16}deg`);
        el.style.setProperty("--hk-rx", `${-y * 10}deg`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [three]);

  const m = MOMENTS[i];

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {/* The keyhole of real work, and the key (desktop; bow = the "b") sized and placed from
          it, so its tip always enters the hole and it stays clear of the headline. */}
      <div className="hk-hole-pos absolute" data-unlocked={unlocked || undefined}>
        {three && (
          <BeazynKey3D
            className="hk-key3d absolute"
            delay={delay}
            tipX={(K3D.tipX - K3D.left) / K3D.w}
            tipY={(K3D.tipY - K3D.top) / K3D.h}
            length={K3D.len / K3D.h}
            angle={K3D.angle}
            onUnlock={unlock}
          />
        )}
        <div className={cn("hk-key-pos absolute", three && "hidden")}>
          <div className="hk-glow" />
          <div ref={tilt} className="hk-tilt">
            <div className="hk-float">
              <div className="hk-turn absolute inset-0">
                <KeySvg />
              </div>
            </div>
          </div>
        </div>
        <div className="hk-hole">
          {/* The light that spills out when the key turns */}
          <div className="hk-flare" />
          <div className="hk-mask absolute inset-0 bg-ink">
            {MOMENTS.map((x, k) => (
              <div key={x.client} className={cn("hk-slide absolute inset-0", k === i && "is-on")}>
                <NextImage
                  src={x.src}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 28vw, 45vw"
                  className="hk-kb object-cover"
                  style={{ objectPosition: x.pos }}
                  loading={k === 0 ? "eager" : "lazy"}
                />
              </div>
            ))}
            <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(11_11_12/.55),transparent_45%)]" />
          </div>
          <svg viewBox="0 0 200 320" className="hk-outline absolute inset-0 size-full overflow-visible">
            <defs>
              <linearGradient id="hk-outline" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#FCAA1D" stopOpacity=".7" />
                <stop offset="1" stopColor="#A7028A" stopOpacity=".7" />
              </linearGradient>
            </defs>
            <path
              d="M100 0a92 92 0 0 1 46 171.7L178 320H22l32-148.3A92 92 0 0 1 100 0z"
              fill="none"
              stroke="url(#hk-outline)"
              strokeWidth="0.8"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
        {/* Which door is open */}
        <div className="hk-caption mt-6 flex flex-col items-center gap-2 text-center">
          <div className="flex items-center gap-3 label-mono">
            {PILLARS.map((p, k) => (
              <span key={p} className="flex items-center gap-3">
                {k > 0 && <span className="size-1 rounded-full bg-white/25" />}
                <span
                  className={cn(
                    "transition-colors duration-500",
                    p === m.pillar ? "text-white" : "text-white/35",
                  )}
                >
                  {p}
                </span>
              </span>
            ))}
          </div>
          <span key={m.client} className="hk-client text-small text-muted">
            {m.client}
          </span>
        </div>
      </div>
    </div>
  );
}

/** The key: the "b" mark as the bow, a brushed shaft, signal-gradient collars and a cut bit. */
function KeySvg() {
  return (
    <svg viewBox="660 600 1820 780" className="hk-svg block size-full overflow-visible">
      <defs>
        <linearGradient id="hk-mark" x1="0" y1="0" x2="0" y2="1">
          {MARK_GRADIENT.map(([o, c]) => (
            <stop key={o} offset={o} stopColor={c} />
          ))}
        </linearGradient>
        {/* Glossy top light on the bow */}
        <linearGradient id="hk-gloss" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".55" />
          <stop offset=".35" stopColor="#fff" stopOpacity=".08" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        {/* Cylinder shading for the shaft */}
        <linearGradient id="hk-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5d5a66" />
          <stop offset=".18" stopColor="#f6f3ee" />
          <stop offset=".42" stopColor="#c9c5d1" />
          <stop offset=".75" stopColor="#77737f" />
          <stop offset="1" stopColor="#c2bfca" />
        </linearGradient>
        <linearGradient id="hk-teeth" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8d8996" />
          <stop offset=".45" stopColor="#efece6" />
          <stop offset="1" stopColor="#8a8693" />
        </linearGradient>
        <linearGradient id="hk-collar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F0559A" />
          <stop offset=".5" stopColor="#A7028A" />
          <stop offset="1" stopColor="#5a0050" />
        </linearGradient>
        <clipPath id="hk-mark-clip">
          <path d={MARK} />
        </clipPath>
      </defs>

      {/* Shaft, bit and tip, drawn behind the bow */}
      <g className="hk-shaft">
        <rect x="1150" y="1078" width="1250" height="64" rx="32" fill="url(#hk-metal)" />
        <rect x="1170" y="1090" width="1210" height="6" rx="3" fill="#fff" opacity=".55" />
        <circle cx="2400" cy="1110" r="40" fill="url(#hk-metal)" />
        <g className="hk-bit">
          <rect x="1985" y="1138" width="360" height="34" rx="10" fill="url(#hk-teeth)" />
          <rect x="2000" y="1160" width="60" height="170" rx="10" fill="url(#hk-teeth)" />
          <rect x="2080" y="1160" width="44" height="112" rx="9" fill="url(#hk-teeth)" />
          <rect x="2144" y="1160" width="60" height="148" rx="10" fill="url(#hk-teeth)" />
          <rect x="2224" y="1160" width="40" height="86" rx="9" fill="url(#hk-teeth)" />
          <rect x="2284" y="1160" width="52" height="124" rx="10" fill="url(#hk-teeth)" />
        </g>
      </g>
      <g className="hk-collars">
        <rect x="1188" y="1046" width="26" height="128" rx="13" fill="url(#hk-collar)" />
        <rect x="1236" y="1046" width="26" height="128" rx="13" fill="url(#hk-collar)" />
      </g>

      {/* Bow: the mark draws itself, fills, then catches the light */}
      <g className="hk-bow">
        <path d={MARK} className="hk-bow-fill" fill="url(#hk-mark)" />
        <rect
          x="684"
          y="631"
          width="481"
          height="712"
          fill="url(#hk-gloss)"
          clipPath="url(#hk-mark-clip)"
          className="hk-bow-fill"
        />
        <path
          d={MARK}
          className="hk-bow-stroke"
          fill="none"
          stroke="url(#hk-mark)"
          strokeWidth="5"
          pathLength={1}
        />
      </g>
    </svg>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { getSeason, offKey } from "@/lib/season";
import { MORPH_ICONS, type MorphIcon } from "./icons";

/*
 * IconMorph: a cloud of particles that draws one line icon, then flows into the next.
 * Raw WebGL (no library), sized for the screen's pixel ratio so it stays sharp on retina.
 *  - cycles through `icons` while on screen, pauses off screen
 *  - the pointer pushes particles aside; a click sends a ripple and moves to the next icon
 *  - elements with data-morph="<icon>" anywhere on the page morph it on hover or focus
 *  - reduced motion: the first icon, drawn once, still
 */

const VERT = `
attribute vec3 aFrom; attribute vec3 aTo; attribute vec4 aR;
uniform float uMorph, uTime, uDpr, uSize, uAspect, uDrift;
uniform vec2 uMouse; uniform vec3 uPulse;
varying float vMix; varying float vA;
void main(){
  float m = smoothstep(0., 1., clamp(uMorph * 1.6 - aR.y * .6, 0., 1.));
  vec3 p = mix(aFrom, aTo, m);
  // mid-flight: swirl and breathe out, so the change reads as a flow rather than a fade
  float mid = sin(m * 3.14159);
  float ang = mid * (aR.x - .5) * 1.4;
  p.xy = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * p.xy;
  p *= 1. + mid * (.12 + aR.z * .22);
  p += uDrift * .012 * vec3(sin(uTime * aR.w + aR.y * 6.283), cos(uTime * aR.w * .8 + aR.x * 6.283), 0.);
  vec2 q = p.xy * .86;
  if (uAspect > 1.) q.x /= uAspect; else q.y *= uAspect;
  // pointer: push aside
  vec2 d = q - uMouse; d.x *= max(uAspect, 1.);
  float dist = length(d);
  vec2 dir = normalize(d + 1e-5);
  q += dir * smoothstep(.28, 0., dist) * .09;
  // click: a ripple
  vec2 r = q - uPulse.xy;
  float age = uPulse.z;
  float ring = exp(-pow((length(r) - age * 1.4) * 8., 2.)) * (1. - age) * step(.0001, age);
  q += normalize(r + 1e-5) * ring * .08;
  gl_Position = vec4(q, 0., 1.);
  gl_PointSize = uSize * uDpr * (.55 + aR.x * .95) * (1. + ring * 1.5 + mid * .35);
  vMix = clamp((p.x + 1.) * .5 * .8 + aR.z * .3, 0., 1.);
  vA = .55 + aR.w * .45;
}`;

const FRAG = `
precision mediump float;
uniform vec3 uColA, uColB; uniform float uOpacity;
varying float vMix; varying float vA;
void main(){
  float d = length(gl_PointCoord - .5);
  float a = smoothstep(.5, .15, d);
  gl_FragColor = vec4(mix(uColA, uColB, vMix), a * vA * uOpacity);
}`;

/** Sample n points on an icon's strokes (x, y in -1..1, a little depth). */
function sample(icon: MorphIcon, n: number): Float32Array {
  const S = 200;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.scale(S / 100, S / 100);
  g.lineWidth = 4.6;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.strokeStyle = "#fff";
  g.stroke(new Path2D(MORPH_ICONS[icon].d));
  const px = g.getImageData(0, 0, S, S).data;
  const lit: number[] = [];
  for (let i = 0; i < S * S; i++) if (px[i * 4 + 3] > 120) lit.push(i);
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const k = lit[Math.floor(Math.random() * lit.length)] ?? 0;
    const x = (k % S) + Math.random();
    const y = Math.floor(k / S) + Math.random();
    out.set([(x / S - 0.5) * 2, -(y / S - 0.5) * 2, (Math.random() - 0.5) * 0.08], i * 3);
  }
  return out;
}

function scatter(n: number): Float32Array {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.9 + Math.random() * 0.9;
    out.set([Math.cos(a) * r, Math.sin(a) * r, 0], i * 3);
  }
  return out;
}

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function hasWebGL() {
  try {
    return !!document.createElement("canvas").getContext("webgl");
  } catch {
    return false;
  }
}

export function IconMorph({
  icons: baseIcons,
  interval = 3400,
  tone = "light",
  showLabel = true,
  className,
}: {
  icons: MorphIcon[];
  interval?: number;
  tone?: "light" | "dark";
  showLabel?: boolean;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [gl, setGl] = useState<boolean | null>(null);
  const [index, setIndex] = useState(0);
  const [labelOn, setLabelOn] = useState(true);
  const [shown, setShown] = useState(0);
  // In season every set ends on a seasonal icon: a snowflake at Christmas, a spark at New Year.
  const [seasonal, setSeasonal] = useState<MorphIcon | null>(null);
  useEffect(() => {
    const s = getSeason();
    const icon = s && localStorage.getItem(offKey(s)) !== "1" ? (s === "christmas" ? "snowflake" : "spark") : null;
    queueMicrotask(() => setSeasonal(icon));
  }, []);
  const icons: MorphIcon[] = seasonal && baseIcons.length > 1 ? [...baseIcons, seasonal] : baseIcons;
  const key = icons.join(",");

  useEffect(() => {
    const ok = hasWebGL();
    queueMicrotask(() => setGl(ok));
  }, []);

  // Label: fade out, swap, fade in; two labels are never on screen together.
  useEffect(() => {
    if (index === shown) return;
    queueMicrotask(() => setLabelOn(false));
    const t = setTimeout(() => {
      setShown(index);
      setLabelOn(true);
    }, 220);
    return () => clearTimeout(t);
  }, [index, shown]);

  useEffect(() => {
    if (!gl) return;
    const cv = canvas.current!;
    const box = wrap.current!;
    const ctx = cv.getContext("webgl", { antialias: false, premultipliedAlpha: false, alpha: true });
    if (!ctx) return;
    const list = key.split(",") as MorphIcon[];
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 768;
    const N = small ? 1500 : 2600;

    const sh = (type: number, src: string) => {
      const s = ctx.createShader(type)!;
      ctx.shaderSource(s, src);
      ctx.compileShader(s);
      return s;
    };
    const prog = ctx.createProgram()!;
    ctx.attachShader(prog, sh(ctx.VERTEX_SHADER, VERT));
    ctx.attachShader(prog, sh(ctx.FRAGMENT_SHADER, FRAG));
    ctx.linkProgram(prog);
    ctx.useProgram(prog);

    const shapes = new Map<MorphIcon, Float32Array>();
    const shape = (i: MorphIcon) => {
      if (!shapes.has(i)) shapes.set(i, sample(i, N));
      return shapes.get(i)!;
    };
    const rnd = new Float32Array(N * 4).map(() => Math.random());
    rnd.forEach((_, i) => {
      if (i % 4 === 3) rnd[i] = 0.4 + Math.random() * 1.2;
    });

    const buf = (name: string, data: Float32Array, size: number) => {
      const b = ctx.createBuffer()!;
      ctx.bindBuffer(ctx.ARRAY_BUFFER, b);
      ctx.bufferData(ctx.ARRAY_BUFFER, data, ctx.DYNAMIC_DRAW);
      const loc = ctx.getAttribLocation(prog, name);
      ctx.enableVertexAttribArray(loc);
      ctx.vertexAttribPointer(loc, size, ctx.FLOAT, false, 0, 0);
      return b;
    };
    let from = calm ? shape(list[0]) : scatter(N);
    let to = shape(list[0]);
    const bFrom = buf("aFrom", from, 3);
    const bTo = buf("aTo", to, 3);
    buf("aR", rnd, 4);

    const U = Object.fromEntries(
      ["uMorph", "uTime", "uDpr", "uSize", "uAspect", "uDrift", "uMouse", "uPulse", "uColA", "uColB", "uOpacity"].map(
        (u) => [u, ctx.getUniformLocation(prog, u)],
      ),
    );
    const [ca, cb] = tone === "dark" ? ["#FCAA1D", "#F0559A"] : ["#F59A0B", "#B0147F"];
    ctx.uniform3fv(U.uColA, hex(ca));
    ctx.uniform3fv(U.uColB, hex(cb));
    ctx.enable(ctx.BLEND);
    if (tone === "dark") ctx.blendFunc(ctx.SRC_ALPHA, ctx.ONE);
    else ctx.blendFunc(ctx.SRC_ALPHA, ctx.ONE_MINUS_SRC_ALPHA);

    let dpr = 1;
    let aspect = 1;
    const resize = () => {
      const r = box.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.max(1, Math.round(r.width * dpr));
      cv.height = Math.max(1, Math.round(r.height * dpr));
      aspect = r.width / Math.max(1, r.height);
      ctx.viewport(0, 0, cv.width, cv.height);
      draw();
    };

    let cur = 0;
    let morph = calm ? 1 : 0;
    let morphStart = performance.now();
    const DUR = 1500;
    const mouse = [9, 9];
    const pulse = [0, 0, 0];
    let pulseT = -1;
    let raf = 0;
    let holdUntil = 0;
    let nextAt = performance.now() + interval;

    // Where each particle is right now (CPU copy of the shader's mix), for interrupted morphs.
    const now3 = () => {
      const out = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        const m = Math.min(Math.max(morph * 1.6 - rnd[i * 4 + 1] * 0.6, 0), 1);
        const k = m * m * (3 - 2 * m);
        for (let j = 0; j < 3; j++) out[i * 3 + j] = from[i * 3 + j] + (to[i * 3 + j] - from[i * 3 + j]) * k;
      }
      return out;
    };
    const go = (i: number) => {
      if (i === cur && morph >= 1) return;
      from = morph >= 1 ? to : now3();
      to = shape(list[i]);
      cur = i;
      morph = 0;
      morphStart = performance.now();
      ctx.bindBuffer(ctx.ARRAY_BUFFER, bFrom);
      ctx.bufferData(ctx.ARRAY_BUFFER, from, ctx.DYNAMIC_DRAW);
      ctx.bindBuffer(ctx.ARRAY_BUFFER, bTo);
      ctx.bufferData(ctx.ARRAY_BUFFER, to, ctx.DYNAMIC_DRAW);
      setIndex(i);
      nextAt = performance.now() + interval + DUR;
    };

    function draw(t = performance.now()) {
      ctx!.clearColor(0, 0, 0, 0);
      ctx!.clear(ctx!.COLOR_BUFFER_BIT);
      ctx!.uniform1f(U.uMorph, morph);
      ctx!.uniform1f(U.uTime, t / 1000);
      ctx!.uniform1f(U.uDpr, dpr);
      ctx!.uniform1f(U.uSize, small ? 2.5 : 2.7);
      ctx!.uniform1f(U.uAspect, aspect);
      ctx!.uniform1f(U.uDrift, calm ? 0 : 1);
      ctx!.uniform2fv(U.uMouse, mouse);
      ctx!.uniform3fv(U.uPulse, pulse);
      ctx!.uniform1f(U.uOpacity, 1);
      ctx!.drawArrays(ctx!.POINTS, 0, N);
    }

    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (!calm) {
        morph = ease(Math.min(1, (t - morphStart) / DUR));
        if (list.length > 1 && t > nextAt && t > holdUntil) go((cur + 1) % list.length);
        if (pulseT >= 0) {
          pulse[2] = Math.min(1, (t - pulseT) / 900);
          if (pulse[2] >= 1) {
            pulse[2] = 0;
            pulseT = -1;
          }
        }
      }
      draw(t);
    };
    const start = () => {
      if (raf || calm) return;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()));
    io.observe(box);
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    resize();

    const toLocal = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)];
    };
    const onMove = (e: PointerEvent) => {
      const [x, y] = toLocal(e);
      mouse[0] = x;
      mouse[1] = y;
    };
    const onLeave = () => {
      mouse[0] = mouse[1] = 9;
    };
    const onDown = (e: PointerEvent) => {
      if (calm) return;
      const [x, y] = toLocal(e);
      pulse[0] = x;
      pulse[1] = y;
      pulseT = performance.now();
      if (list.length > 1) go((cur + 1) % list.length);
    };
    // Hover or focus on anything marked data-morph="<icon>" shows that icon.
    const onPoint = (e: Event) => {
      const el = (e.target as Element | null)?.closest?.("[data-morph]");
      if (!el) return;
      const i = list.indexOf(el.getAttribute("data-morph") as MorphIcon);
      if (i < 0) return;
      holdUntil = performance.now() + 4000;
      if (calm) {
        from = to = shape(list[i]);
        ctx.bindBuffer(ctx.ARRAY_BUFFER, bFrom);
        ctx.bufferData(ctx.ARRAY_BUFFER, from, ctx.DYNAMIC_DRAW);
        ctx.bindBuffer(ctx.ARRAY_BUFFER, bTo);
        ctx.bufferData(ctx.ARRAY_BUFFER, to, ctx.DYNAMIC_DRAW);
        cur = i;
        setIndex(i);
        draw();
      } else go(i);
    };
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerleave", onLeave);
    cv.addEventListener("pointerdown", onDown);
    document.addEventListener("pointerover", onPoint);
    document.addEventListener("focusin", onPoint);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerleave", onLeave);
      cv.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerover", onPoint);
      document.removeEventListener("focusin", onPoint);
      ctx.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [gl, key, interval, tone]);

  const current = icons[shown] ?? icons[0];
  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      <div ref={wrap} className="relative aspect-square w-full" aria-hidden="true">
        {gl ? (
          <canvas ref={canvas} className="absolute inset-0 size-full cursor-crosshair touch-pan-y" />
        ) : (
          gl === false && (
            <svg viewBox="0 0 100 100" className="absolute inset-[12%] size-[76%]">
              <defs>
                <linearGradient id="im-g" x1="0" x2="1">
                  <stop offset="0" stopColor="#F08A00" />
                  <stop offset="1" stopColor="#D51F76" />
                </linearGradient>
              </defs>
              <path
                d={MORPH_ICONS[current].d}
                fill="none"
                stroke="url(#im-g)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )
        )}
      </div>
      {showLabel && (
        <p
          className={cn(
            "flex items-center gap-3 label-mono transition-[opacity,translate] duration-200 ease-out",
            tone === "dark" ? "text-white/60" : "text-muted",
            labelOn ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
          )}
          aria-live="off"
        >
          {icons.length > 1 && (
            <span className="tabular-nums">
              {String(shown + 1).padStart(2, "0")}
              <span className="opacity-40"> / {String(icons.length).padStart(2, "0")}</span>
            </span>
          )}
          <span className={tone === "dark" ? "text-white" : "text-ink"}>{MORPH_ICONS[current].label}</span>
        </p>
      )}
    </div>
  );
}

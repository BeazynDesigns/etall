"use client";

import { useEffect, useRef } from "react";

/**
 * The one WebGL moment (brief §5.1): a fluid "signal" ribbon in the logo gradient.
 * A single full-screen shader on raw WebGL (no three.js): same look, a few KB instead of ~900KB,
 * which keeps mobile Total Blocking Time inside the 95+ Lighthouse budget.
 * Reacts to pointer (fine pointers) and scroll; idles on touch; pauses off-screen and in background tabs.
 */

const VERT = `
attribute vec2 p;
varying vec2 vUv;
void main() { vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform float uTime;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform float uScroll;
uniform vec3 uBg, uC0, uC1, uC2, uC3;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; } return v; }
vec3 palette(float t) {
  t = clamp(t, 0.0, 1.0);
  vec3 c = mix(uC0, uC1, smoothstep(0.0, 0.35, t));
  c = mix(c, uC2, smoothstep(0.3, 0.7, t));
  return mix(c, uC3, smoothstep(0.65, 1.0, t));
}
void main() {
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2((vUv.x - 0.5) * aspect, vUv.y - 0.5);
  float t = uTime * 0.12;
  vec3 col = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float y = 0.16 * sin(p.x * 1.5 + t * 2.0 + fi * 1.7)
            + 0.24 * (fbm(vec2(p.x * 1.1 + t, fi * 3.1 + t * 0.5)) - 0.5)
            + (fi - 1.0) * 0.085 - 0.08;
    float mx = (uMouse.x - 0.5) * aspect;
    y += (uMouse.y - 0.5) * 0.22 * exp(-pow((p.x - mx) * 1.4, 2.0));
    y += uScroll * 0.45;
    float w = 0.045 + 0.03 * sin(p.x * 2.0 + t * 3.0 + fi);
    float d = abs(p.y - y);
    col += palette(vUv.x * 0.85 + 0.15 * sin(t + fi)) * (smoothstep(w, 0.0, d) + exp(-d * 16.0) * 0.32) * (1.0 - fi * 0.24);
  }
  col *= 0.86 + 0.14 * fbm(p * 5.0 + t);
  gl_FragColor = vec4(uBg + col, 1.0);
}
`;

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export default function SignalRibbon({ onReady }: { onReady?: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const gl = el.getContext("webgl", {
      antialias: false,
      alpha: false,
      powerPreference: "low-power",
      preserveDrawingBuffer: false,
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    // One oversized triangle covers the screen.
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (n: string) => gl.getUniformLocation(prog, n);
    const [uTime, uRes, uMouse, uScroll] = ["uTime", "uRes", "uMouse", "uScroll"].map(u);
    gl.uniform3fv(u("uBg"), rgb("#0B0B0C"));
    gl.uniform3fv(u("uC0"), rgb("#FCAA1D"));
    gl.uniform3fv(u("uC1"), rgb("#EF524D"));
    gl.uniform3fv(u("uC2"), rgb("#D51F76"));
    gl.uniform3fv(u("uC3"), rgb("#A7028A"));

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    // Phones render at reduced resolution and 30fps (brief §8); the ribbon is soft, so it holds up.
    const dpr = fine ? Math.min(window.devicePixelRatio || 1, 1.5) : 0.75;
    const frameMs = fine ? 0 : 1000 / 30;
    const resize = () => {
      const w = Math.round(el.clientWidth * dpr);
      const h = Math.round(el.clientHeight * dpr);
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uRes, w, h);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    const mouse = { x: 0.5, y: 0.5 },
      target = { x: 0.5, y: 0.5 };
    let scroll = 0;
    const onMove = (e: PointerEvent) => {
      target.x = e.clientX / window.innerWidth;
      target.y = 1 - e.clientY / window.innerHeight;
    };
    if (fine) window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0,
      last = performance.now(),
      time = 0,
      visible = true,
      ready = false;
    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      if (frameMs && now - last < frameMs) {
        raf = requestAnimationFrame(frame);
        return;
      }
      time += Math.min((now - last) / 1000, 0.05);
      last = now;
      mouse.x += (target.x - mouse.x) * 0.05;
      mouse.y += (target.y - mouse.y) * 0.05;
      scroll += (Math.min(window.scrollY / window.innerHeight, 1) - scroll) * 0.1;
      gl.uniform1f(uTime, time);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uScroll, scroll);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!ready) {
        ready = true;
        onReady?.();
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", start);
    start();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", start);
      window.removeEventListener("pointermove", onMove);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [onReady]);

  return <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />;
}

"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useLenis } from "@/components/motion/SmoothScroll";
import { START_HREF } from "@/lib/site";
import { cn } from "@/lib/utils/cn";
import { CHAPTER_COUNT, current, panel, panelAt } from "./timeline";

const DrawingScene = dynamic(() => import("./DrawingScene"), { ssr: false });

const CHAPTERS = [
  {
    label: "Design",
    title: "Every business starts as a sketch.",
    body: "Everything we make starts as a line on a page: we find the shape of the idea before anything is built.",
  },
  { label: "Brand", title: "Then it gets a face.", body: "An identity people remember, and trust on sight." },
  { label: "Structure", title: "Structure lets it grow.", body: "Strategy and systems that hold when the business doubles." },
  { label: "Exposure", title: "Exposure gets it seen.", body: "Campaigns and content that reach the right people." },
  { label: "Technology", title: "Technology makes it work.", body: "Websites, apps and platforms that carry the business." },
] as const;

/** Can this device draw the scene? (Software renderers would crawl, so they get the copy only.) */
function hasGPU() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const r = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|software|basic render/i.test(r);
  } catch {
    return false;
  }
}

/**
 * Home story: "Business, by design". Beazyn = business + design, told as a hand drawing on a
 * drafting table. A tall section pins a 3D stage (DrawingScene); scroll scrubs the story and the
 * copy panels and chapter rail follow the same timeline (timeline.ts).
 */
export function BusinessByDesign() {
  const section = useRef<HTMLElement>(null);
  const progress = useMemo(() => ({ current: 0 }), []);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const railFill = useRef<HTMLSpanElement>(null);
  const [gpu, setGpu] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(-1);
  const lenis = useLenis();

  useEffect(() => {
    const ok = hasGPU();
    queueMicrotask(() => setGpu(ok));
  }, []);

  // One loop for progress, copy panels and the rail (no React renders per frame).
  useEffect(() => {
    let raf = 0;
    let last = -2;
    let overHeader = false;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const el = section.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(Math.max(-r.top / Math.max(1, r.height - window.innerHeight), 0), 1);
      progress.current = p;
      panels.current.forEach((node, k) => {
        if (!node) return;
        const { o, y } = panel(p, k - 1);
        node.style.opacity = String(o);
        node.style.transform = `translate3d(0, ${y}px, 0)`;
        node.style.visibility = o < 0.01 ? "hidden" : "visible";
      });
      if (railFill.current) railFill.current.style.transform = `scaleX(${p})`;
      // Keep the site header dark while the (dark) story is under it.
      const under = r.top < 72 && r.bottom > 72;
      if (under !== overHeader) {
        overHeader = under;
        window.dispatchEvent(new CustomEvent("bz-story", { detail: under }));
      }
      const c = current(p);
      if (c !== last) {
        last = c;
        setActive(c);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.dispatchEvent(new CustomEvent("bz-story", { detail: false }));
    };
  }, [progress]);

  const goTo = (i: number) => {
    const el = section.current;
    if (!el) return;
    const y = el.offsetTop + panelAt(i) * (el.offsetHeight - window.innerHeight);
    if (lenis) lenis.scrollTo(y, { duration: 1.6 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <section
      ref={section}
      aria-label="Business, by design"
      className="theme-ink relative bg-ink text-white"
      style={{ height: "1000svh" }}
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* Stage */}
        {gpu && <DrawingScene progress={progress} onReady={() => setReady(true)} />}
        {gpu === false && (
          <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_70%_45%,rgb(213_31_118/.25),transparent_70%),radial-gradient(40%_40%_at_80%_60%,rgb(252_170_29/.18),transparent_70%)]" />
        )}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 bg-ink transition-opacity duration-[1600ms] ease-out-expo",
            (ready || gpu === false) && "opacity-0",
          )}
        />
        {/* Legibility: shade behind the copy (left on wide screens, bottom on tall ones). */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgb(11_11_12/.92)_0%,rgb(11_11_12/.6)_35%,transparent_60%)] lg:bg-[linear-gradient(90deg,rgb(11_11_12/.88)_0%,rgb(11_11_12/.55)_30%,transparent_55%)]"
        />

        <div className="container-site pointer-events-none absolute inset-0">
          <div className="relative h-full">
            {/* Intro */}
            <div
              ref={(n) => {
                panels.current[0] = n;
              }}
              className="pointer-events-auto absolute inset-x-0 bottom-[calc(12svh+3rem)] md:bottom-[12svh] max-w-3xl lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2"
            >
              <p className="label-mono text-white/55">
                Beazyn <span className="tracking-normal text-white/40 normal-case">/ˈbiː.zaɪn/</span>
              </p>
              <h1 className="mt-5 text-display">
                Business
                <br />
                <em className="text-signal not-italic">+</em> Design.
              </h1>
              <p className="mt-6 max-w-lg text-lead text-white/70">
                We design brands, build websites and apps, and print your merch. One team in Lagos, working with
                clients anywhere.
              </p>
              <div className="mt-7 flex flex-wrap gap-2.5 md:mt-8 md:gap-3">
                <Button href={START_HREF} className="md:h-14 md:px-7 md:text-body">
                  Start a project
                </Button>
                <Button href="/work" variant="ghost" className="md:h-14 md:px-7 md:text-body">
                  See our work
                </Button>
              </div>
              <p className="mt-10 hidden items-center gap-3 label-mono text-white/45 lg:flex">
                <span className="relative block h-8 w-px overflow-hidden bg-white/15">
                  <span className="bbd-cue absolute inset-x-0 top-0 h-1/2 bg-white/70" />
                </span>
                Scroll to draw
              </p>
            </div>

            {/* Chapters */}
            {CHAPTERS.map((c, i) => (
              <div
                key={c.label}
                ref={(n) => {
                  panels.current[i + 1] = n;
                }}
                style={{ opacity: 0, visibility: "hidden" }}
                className="absolute inset-x-0 bottom-[10svh] max-w-xl lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2"
              >
                <p className="flex items-center gap-3 label-mono">
                  <span className="text-signal">{String(i + 1).padStart(2, "0")}</span>
                  <span className="h-px w-8 bg-white/25" />
                  <span className="text-white/60">{c.label}</span>
                </p>
                <h2 className="mt-5 text-h1">{c.title}</h2>
                <p className="mt-5 max-w-md text-lead text-white/65">{c.body}</p>
              </div>
            ))}

            {/* Outro */}
            <div
              ref={(n) => {
                panels.current[CHAPTER_COUNT + 1] = n;
              }}
              style={{ opacity: 0, visibility: "hidden" }}
              className="pointer-events-auto absolute inset-x-0 bottom-[calc(10svh+3rem)] md:bottom-[10svh] max-w-2xl lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2"
            >
              <p className="label-mono text-white/55">Beazyn</p>
              <h2 className="mt-5 text-display">
                Business <em className="text-signal not-italic">+</em> Design.
              </h2>
              <p className="mt-6 max-w-md text-lead text-white/65">
                Five lines, one idea. Let&apos;s draw yours.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Button href={START_HREF} className="md:h-14 md:px-7 md:text-body">
                  Start a project
                </Button>
                <Button href="/work" variant="ghost" className="md:h-14 md:px-7 md:text-body">
                  See our work
                </Button>
              </div>
            </div>

            {/* Chapter rail: a slim strip along the bottom, clear of the drawing and the copy. */}
            <nav
              aria-label="Chapters"
              className="pointer-events-auto absolute bottom-8 left-0 hidden w-[min(34rem,45%)] flex-col gap-4 lg:flex [@media(max-height:700px)]:hidden"
            >
              <span aria-hidden="true" className="relative h-px bg-white/12">
                <span ref={railFill} className="absolute inset-0 origin-left scale-x-0 bg-white/60" />
              </span>
              <ol className="flex justify-between gap-4">
                {CHAPTERS.map((c, i) => (
                  <li key={c.label}>
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-current={active === i ? "step" : undefined}
                      className={cn(
                        "flex items-center gap-2 label-mono transition-colors duration-500",
                        active === i ? "text-white" : "text-white/35 hover:text-white/70",
                      )}
                    >
                      <span className={cn(active === i && "text-signal")}>{String(i + 1).padStart(2, "0")}</span>
                      {c.label}
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics/track";
import { cn } from "@/lib/utils/cn";

/** Reading progress bar pinned under the header (brief §5.3). */
export function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current)
        bar.current.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div aria-hidden="true" className="fixed inset-x-0 top-0 z-[55] h-0.5">
      <div ref={bar} className="h-full origin-left scale-x-0 bg-signal" />
    </div>
  );
}

/** Chapter dots on the right edge (desktop). Active chapter follows scroll. */
export function ChapterNav({ chapters }: { chapters: { id: string; label: string }[] }) {
  const [active, setActive] = useState(chapters[0]?.id);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const c of chapters) {
      const el = document.getElementById(c.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [chapters]);

  return (
    <nav aria-label="Chapters" className="fixed top-1/2 right-6 z-30 hidden -translate-y-1/2 xl:block">
      <ol className="flex flex-col gap-3">
        {chapters.map((c) => (
          <li key={c.id}>
            <a
              href={`#${c.id}`}
              aria-current={active === c.id ? "true" : undefined}
              className="group flex min-h-6 items-center justify-end gap-3"
            >
              <span
                className={cn(
                  "label-mono text-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100",
                  active === c.id && "text-fg",
                )}
              >
                {c.label}
              </span>
              <span
                className={cn(
                  "block h-1.5 rounded-pill transition-all duration-500 ease-out-expo",
                  active === c.id ? "w-6 bg-signal" : "w-1.5 bg-fg/30",
                )}
              />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Native share sheet on phones (Web Share API); copies the link elsewhere. */
export function ShareButton({ title, className }: { title: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        /* dismissed */
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      type="button"
      onClick={share}
      className={cn(
        "inline-flex h-11 pressable items-center gap-2 rounded-pill border border-rule px-4 text-small hover:border-fg",
        className,
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
        <path d="M8 10V2m0 0L5 5m3-3 3 3M3 8v5h10V8" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <span aria-live="polite">{copied ? "Link copied" : "Share"}</span>
    </button>
  );
}

/** Fires case_study_complete once the results come into view (brief §11 funnel). */
export function TrackOnView({
  event,
  props,
  children,
}: {
  event: "case_study_complete";
  props?: Record<string, unknown>;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          track(event, props);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [event, props]);
  return <div ref={ref}>{children}</div>;
}

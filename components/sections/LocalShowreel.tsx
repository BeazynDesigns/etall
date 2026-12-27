"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SectionHeader } from "@/components/ui/SectionHeader";

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * The Beazyn showreel, rendered with Remotion from the real portfolio (../beazyn-showreel,
 * `npm run render:site`). Muted loop that only plays while on screen; phones get the 540p file.
 * Never auto-plays under reduced motion, and has a pause/play control (WCAG 2.2.2).
 */
export function LocalShowreel() {
  const video = useRef<HTMLVideoElement>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  const calm = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCE).matches,
    () => true,
  );

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    // Pick the file once, when the element mounts: small screens get the lighter render.
    if (!v.src) v.src = window.innerWidth < 768 ? "/media/showreel-540.mp4" : "/media/showreel-1080.mp4";
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !userPaused && !calm) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.4 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [userPaused, calm]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      setUserPaused(false);
      v.play().catch(() => {});
    } else {
      setUserPaused(true);
      v.pause();
    }
  };

  return (
    <section aria-labelledby="reel" className="py-section">
      <SectionHeader
        id="reel"
        label="Showreel"
        title={
          <>
            Twenty seconds of <em className="accent">what we make.</em>
          </>
        }
      />
      <div className="reel-grow container-site mt-12 md:mt-16">
        <div className="theme-ink relative aspect-video overflow-hidden rounded-card bg-ink">
          <video
            ref={video}
            muted
            loop
            playsInline
            preload="none"
            poster="/media/showreel-poster.jpg"
            aria-label="Beazyn showreel: an idea, the RRS fleet identity, the Hallelujah Challenge app, more apps, team kits worn on the pitch, merch and print, and the Beazyn logo"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className="absolute inset-0 size-full object-cover"
          >
            {/* The reel is silent: the captions track says so. */}
            <track kind="captions" src="/media/captions/no-speech.vtt" srcLang="en" label="English" />
          </video>
          <button
            type="button"
            onClick={toggle}
            className="absolute bottom-4 left-4 flex h-11 pressable items-center gap-2 rounded-pill material pr-4 pl-2 text-small font-medium md:bottom-6 md:left-6"
          >
            <span aria-hidden="true" className="grid size-7 place-items-center rounded-full bg-fg text-bg">
              {playing ? (
                <svg viewBox="0 0 16 16" className="size-3">
                  <path d="M4 2.5h3v11H4zm5 0h3v11H9z" fill="currentColor" />
                </svg>
              ) : (
                <svg viewBox="0 0 16 16" className="size-3">
                  <path d="M4.5 2.5v11l9-5.5z" fill="currentColor" />
                </svg>
              )}
            </span>
            {playing ? "Pause" : "Play reel"}
            <span className="sr-only">{playing ? " showreel" : ""}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

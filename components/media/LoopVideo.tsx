"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Muted, looping clip (work cards, case study blocks). Plays when 35% in view,
 * pauses off-screen (brief §8), never autoplays under reduced motion or Save-Data.
 * Source: Mux static MP4 rendition (enable "MP4 support" on the Mux asset), or a local
 * MP4 in /public (`src`). Nothing downloads until the clip first comes into view; then a slot
 * under ~1300 device pixels wide (phones, cards) gets the small rendition: Mux `low.mp4`, or
 * the local `name-sm.mp4` (960px) that sits beside every local clip. A local clip has no poster of its own: the Picture beneath it shows
 * until the first frame plays, and stays visible when motion is reduced.
 * `audio`: the clip has a soundtrack. It still starts muted (browsers only autoplay muted video);
 * a "Sound on" button unmutes it and plays from the start.
 */
export function LoopVideo({
  playbackId,
  src,
  poster,
  className,
  label,
  audio,
}: {
  playbackId?: string;
  src?: string;
  poster?: string;
  className?: string;
  label?: string;
  audio?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const toggleSound = () => {
    const v = ref.current;
    if (!v) return;
    const next = !muted;
    v.muted = next;
    if (next) delete v.dataset.sound;
    else v.dataset.sound = "on";
    if (!next) {
      v.currentTime = 0;
      v.play().catch(() => {});
    }
    setMuted(next);
  };

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (calm || saveData) return;
    const pick = () => {
      const small = v.clientWidth * Math.min(window.devicePixelRatio || 1, 2) < 1300;
      if (src) return small ? src.replace(/\.mp4$/, "-sm.mp4") : src;
      return `https://stream.mux.com/${playbackId}/${small ? "low" : "medium"}.mp4`;
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.35) {
          if (!v.getAttribute("src")) v.src = pick();
          // React does not reliably set `muted` on a server-rendered <video>, and browsers only
          // autoplay muted video: set it here, unless the visitor has turned the sound on.
          if (!v.dataset.sound) v.muted = true;
          v.play().catch(() => {});
        } else v.pause();
      },
      { threshold: [0, 0.35] },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [src, playbackId]);

  const video = (
    <video
      ref={ref}
      className={className}
      muted={muted}
      loop
      playsInline
      preload="none"
      poster={poster ?? (playbackId ? `https://image.mux.com/${playbackId}/thumbnail.webp?width=1280` : undefined)}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {/* Silent loops say so in a captions track (WCAG 1.2.2; flagged by Lighthouse otherwise). */}
      {!audio && <track kind="captions" src="/media/captions/no-speech.vtt" srcLang="en" label="English" />}
    </video>
  );
  if (!audio) return video;
  return (
    <>
      {video}
      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={!muted}
        className="absolute right-4 bottom-4 z-10 inline-flex h-10 pressable items-center gap-2 rounded-pill bg-black/55 px-4 text-small text-white backdrop-blur-md transition-colors hover:bg-black/70"
      >
        <svg aria-hidden viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M3 8v4h3l4 3.5v-11L6 8H3z" fill="currentColor" stroke="none" />
          {muted ? <path d="m13 7.5 5 5m0-5-5 5" /> : <path d="M13.5 7a4 4 0 0 1 0 6M15.5 5a7 7 0 0 1 0 10" />}
        </svg>
        {muted ? "Sound on" : "Mute"}
      </button>
    </>
  );
}

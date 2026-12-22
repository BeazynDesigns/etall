"use client";

import { useEffect, useRef } from "react";

/**
 * Muted, looping clip (work cards, case study blocks). Plays when 60% in view,
 * pauses off-screen (brief §8), never autoplays under reduced motion or Save-Data.
 * Source: Mux static MP4 rendition (enable "MP4 support" on the Mux asset), or a local
 * MP4 in /public (`src`). A local clip has no poster of its own: the Picture beneath it shows
 * until the first frame plays, and stays visible when motion is reduced.
 */
export function LoopVideo({
  playbackId,
  src,
  poster,
  className,
  label,
}: {
  playbackId?: string;
  src?: string;
  poster?: string;
  className?: string;
  label?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (calm || saveData) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.6) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: [0, 0.6] },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className={className}
      muted
      loop
      playsInline
      preload="none"
      poster={poster ?? (playbackId ? `https://image.mux.com/${playbackId}/thumbnail.webp?width=1280` : undefined)}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <source src={src ?? `https://stream.mux.com/${playbackId}/medium.mp4`} type="video/mp4" />
    </video>
  );
}

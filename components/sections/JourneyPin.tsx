"use client";

import { useEffect } from "react";
import { useLenis } from "@/components/motion/SmoothScroll";

/** Attaches the GSAP pin to the server-rendered journey. Renders nothing. */
export function JourneyPin() {
  const lenis = useLenis();

  useEffect(() => {
    const section = document.getElementById("journey-section");
    const track = section?.querySelector<HTMLElement>("[data-journey-track]");
    const progress = section?.querySelector<HTMLElement>("[data-journey-progress]");
    const wide = window.matchMedia("(min-width: 64rem)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!section || !track || !wide || calm) return;

    let cleanup = () => {};
    let cancelled = false;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const distance = () => track.scrollWidth - window.innerWidth;
      const ctx = gsap.context(() => {
        gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progress) progress.style.transform = `scaleX(${self.progress})`;
            },
          },
        });
      }, section);
      const onLenis = () => ScrollTrigger.update();
      lenis?.on("scroll", onLenis);
      cleanup = () => {
        lenis?.off("scroll", onLenis);
        ctx.revert();
      };
    })();
    return () => {
      cancelled = true;
      cleanup();
    };
  }, [lenis]);

  return null;
}

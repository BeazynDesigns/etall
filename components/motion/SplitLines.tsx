"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Line-by-line masked headline reveal (brief §4.5), without per-letter spans.
 * Page H1s (onView=false) get a CSS-only rise instead, so the largest contentful paint is
 * the first frame (mobile LCP); every other heading splits lazily as it nears the viewport.
 * Server HTML is the plain heading (no layout shift, readable without JS).
 * On mount, words are wrapped in masks and staggered by the line they sit on,
 * which reads as a line reveal and survives nested <em> accents. The heading keeps
 * its accessible name via aria-label; the animated copy is aria-hidden.
 */
export function SplitLines({
  as: Tag = "h2",
  className,
  children,
  delay = 0,
  stagger = 90,
  onView = true,
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  delay?: number;
  stagger?: number;
  /** false = play immediately (hero), true = when scrolled into view */
  onView?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const original = el.innerHTML;
    let split = false;

    /** Wrap words in masks and stagger them by line. Done lazily: only when the heading nears the viewport. */
    const doSplit = () => {
      split = true;
      const label = el.textContent?.replace(/\s+/g, " ").trim() ?? "";
      const inner = document.createElement("span");
      inner.setAttribute("aria-hidden", "true");
      inner.innerHTML = original;
      el.replaceChildren(inner);
      el.setAttribute("aria-label", label);
      const walker = document.createTreeWalker(inner, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      while (walker.nextNode()) nodes.push(walker.currentNode as Text);
      const words: HTMLElement[] = [];
      for (const node of nodes) {
        const frag = document.createDocumentFragment();
        for (const part of node.data.split(/(\s+)/)) {
          if (!part) continue;
          if (/^\s+$/.test(part)) {
            frag.append(document.createTextNode(" "));
            continue;
          }
          const mask = document.createElement("span");
          mask.className = "split-mask";
          const word = document.createElement("span");
          word.className = "split-word";
          word.textContent = part;
          mask.append(word);
          frag.append(mask);
          words.push(word);
        }
        node.replaceWith(frag);
      }
      // All writes done above; read layout once per word in a single pass.
      const tops = words.map((w) => Math.round((w.parentElement as HTMLElement).offsetTop));
      const lines: number[] = [];
      words.forEach((w, i) => {
        let line = lines.findIndex((t) => Math.abs(t - tops[i]) < 4);
        if (line === -1) line = lines.push(tops[i]) - 1;
        w.style.transitionDelay = `${delay + line * stagger}ms`;
      });
      el.dataset.split = "ready";
      requestAnimationFrame(() => requestAnimationFrame(() => (el.dataset.split = "in")));
    };

    let io: IntersectionObserver | undefined;
    if (!onView) return; // Page headlines use the CSS-only .rise (painted at first frame: fast LCP).
    {
      // Below the fold: nothing happens until the heading is about to be seen.
      if (el.getBoundingClientRect().top < window.innerHeight * 0.85) return;
      io = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          io?.disconnect();
          doSplit();
        },
        { rootMargin: "0px 0px -10% 0px" },
      );
      io.observe(el);
    }

    return () => {
      io?.disconnect();
      if (split) {
        el.innerHTML = original;
        el.removeAttribute("aria-label");
        delete el.dataset.split;
      }
    };
  }, [delay, stagger, onView]);

  return (
    <Tag ref={ref} className={cn(!onView && "rise", className)}>
      {children}
    </Tag>
  );
}

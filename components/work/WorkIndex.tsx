"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { MediaFill } from "@/components/media/Media";
import { Segmented } from "@/components/os/Segmented";
import { Chip } from "@/components/ui/Chip";
import { DISCIPLINE_LABEL, INDUSTRY_LABEL } from "@/lib/content/labels";
import type { WorkCard as WorkCardT } from "@/lib/content/types";
import { track } from "@/lib/analytics/track";
import { cn } from "@/lib/utils/cn";
import { workSpan } from "@/lib/work-layout";
import { WorkCard } from "./WorkCard";

type View = "grid" | "list";

/**
 * Work index (brief §5.2): grid or list, discipline + industry filters synced to the URL
 * (/work?d=brand&i=fintech&view=list), GSAP Flip between filter states.
 */
export function WorkIndex({ work }: { work: WorkCardT[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const d = params.get("d");
  const i = params.get("i");
  const view: View = params.get("view") === "list" ? "list" : "grid";

  const disciplines = useMemo(
    () => Object.keys(DISCIPLINE_LABEL).filter((k) => work.some((w) => w.disciplines.includes(k))),
    [work],
  );
  const industries = useMemo(
    () => [...new Set(work.map((w) => w.industry).filter(Boolean) as string[])],
    [work],
  );
  const matches = (w: WorkCardT) => (!d || w.disciplines.includes(d)) && (!i || w.industry === i);
  // Rhythm follows what is on show, so filtering keeps the wide/narrow alternation.
  const pos = new Map(work.filter(matches).map((w, n) => [w.slug, n]));
  const count = work.filter(matches).length;

  const grid = useRef<HTMLUListElement>(null);
  const flipState = useRef<unknown>(null);
  const gsapMods = useRef<{ gsap: typeof import("gsap").gsap; Flip: typeof import("gsap/Flip").Flip } | null>(
    null,
  );

  const update = async (next: Record<string, string | null>) => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm && grid.current && view === "grid") {
      if (!gsapMods.current) {
        const [{ gsap }, { Flip }] = await Promise.all([import("gsap"), import("gsap/Flip")]);
        gsap.registerPlugin(Flip);
        gsapMods.current = { gsap, Flip };
      }
      flipState.current = gsapMods.current.Flip.getState(grid.current.querySelectorAll("[data-flip]"));
    }
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v) sp.set(k, v);
      else sp.delete(k);
    }
    const qs = sp.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    track("work_filter", next);
  };

  useLayoutEffect(() => {
    const state = flipState.current;
    const mods = gsapMods.current;
    if (!state || !mods) return;
    flipState.current = null;
    const { gsap, Flip } = mods;
    Flip.from(state as Parameters<typeof Flip.from>[0], {
      duration: 0.7,
      ease: "expo.out",
      absolute: true,
      scale: true,
      onEnter: (els) =>
        gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.5 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.94, duration: 0.3 }),
    });
  }, [d, i]);

  return (
    <div className="flex flex-col gap-10">
      <div className="container-site flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-3">
          <div
            role="group"
            aria-label="Filter by discipline"
            className="-mx-(--margin) scrollbar-none flex snap-x gap-2 overflow-x-auto px-(--margin) md:mx-0 md:flex-wrap md:px-0"
          >
            <Chip selected={!d} onClick={() => update({ d: null })} className="snap-start">
              All
            </Chip>
            {disciplines.map((k) => (
              <Chip
                key={k}
                selected={d === k}
                onClick={() => update({ d: d === k ? null : k })}
                className="snap-start"
              >
                {DISCIPLINE_LABEL[k]}
              </Chip>
            ))}
          </div>
          {industries.length > 1 && (
            <div className="flex items-center gap-3">
              <label htmlFor="industry" className="label-mono text-muted">
                Industry
              </label>
              <select
                id="industry"
                value={i ?? ""}
                onChange={(e) => update({ i: e.target.value || null })}
                className="h-11 rounded-pill border border-rule bg-bg px-4 text-small text-fg"
              >
                <option value="">All industries</option>
                {industries.map((k) => (
                  <option key={k} value={k}>
                    {INDUSTRY_LABEL[k] ?? k}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        <Segmented
          label="View"
          value={view}
          onChange={(v) => update({ view: v === "grid" ? null : v })}
          options={[
            { value: "grid", label: "Grid" },
            { value: "list", label: "List" },
          ]}
          className="w-44 shrink-0"
        />
      </div>

      <p className="container-site label-mono text-muted" aria-live="polite">
        {count} {count === 1 ? "project" : "projects"}
      </p>

      {view === "grid" ? (
        <ul ref={grid} className="grid-site gap-y-14 md:gap-y-20">
          {work.map((w, idx) => (
            <li
              key={w.slug}
              data-flip={w.slug}
              hidden={!matches(w)}
              className={workSpan(pos.get(w.slug) ?? idx).li}
            >
              <WorkCard
                work={w}
                headingLevel="h2"
                priority={idx === 0}
                sizes={workSpan(pos.get(w.slug) ?? idx).sizes}
              />
            </li>
          ))}
        </ul>
      ) : (
        <WorkList work={work.filter(matches)} />
      )}

      {count === 0 && (
        <p className="container-site text-lead text-muted">
          No projects match yet.{" "}
          <button
            type="button"
            onClick={() => update({ d: null, i: null })}
            className="underline underline-offset-4"
          >
            Clear filters
          </button>
        </p>
      )}
    </div>
  );
}

/** List view: text rows; on desktop the image follows the cursor, on phones rows carry a thumbnail. */
function WorkList({ work }: { work: WorkCardT[] }) {
  const [hover, setHover] = useState<string | null>(null);
  const float = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !float.current) return;
    float.current.style.transform = `translate3d(${e.clientX + 24}px, ${e.clientY - 120}px, 0)`;
  };

  return (
    <div className="relative container-site" onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
      <ul className="border-t border-rule">
        {work.map((w) => (
          <li
            key={w.slug}
            className="border-b border-rule"
            onPointerEnter={(e) => e.pointerType === "mouse" && setHover(w.slug)}
          >
            <Link
              href={`/work/${w.slug}`}
              className="group grid grid-cols-[4.5rem_1fr] items-center gap-4 py-4 md:grid-cols-12 md:gap-(--gutter) md:py-7"
            >
              <span className="relative aspect-square overflow-hidden rounded-[14px] bg-surface md:hidden">
                <MediaFill media={w.media} sizes="72px" still />
              </span>
              <span className="flex flex-col gap-1 md:col-span-7">
                <span className="font-display text-h3 transition-colors group-hover:text-accent">
                  {w.client}
                </span>
                <span className="text-small text-muted md:text-body">{w.title}</span>
              </span>
              <span className="hidden gap-2 md:col-span-3 md:flex md:flex-wrap">
                {w.disciplines.map((k) => (
                  <span key={k} className="rounded-pill border border-rule px-3 py-1 text-small text-muted">
                    {DISCIPLINE_LABEL[k] ?? k}
                  </span>
                ))}
              </span>
              <span className="hidden text-right label-mono text-muted md:col-span-2 md:block">{w.year}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div
        ref={float}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-30 hidden w-72 md:block"
      >
        {work.map((w) => (
          <div
            key={w.slug}
            className={cn(
              "absolute inset-x-0 top-0 aspect-[4/3] overflow-hidden rounded-card transition-[opacity,transform] duration-500 ease-out-expo",
              hover === w.slug ? "scale-100 opacity-100" : "scale-90 opacity-0",
            )}
          >
            <MediaFill media={w.media} sizes="288px" still />
          </div>
        ))}
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { BeazifyDots } from "@/components/layout/BeazifyDots";
import { Artwork } from "@/components/media/Artwork";
import { Picture } from "@/components/media/Media";
import { SERVICE_IMAGE } from "@/lib/content/service-images";
import type { Service } from "@/lib/content/types";
import { cn } from "@/lib/utils/cn";

const TONE = {
  brand: "signal",
  digital: "graphite",
  ai: "violet",
  growth: "amber",
  make: "beazify",
} as const;

/**
 * "What we do" (brief §5.1). Rows expand on hover (desktop) or tap (phones), showing
 * deliverables and a thumbnail. Make is the Beazify row, in Beazify's own colors.
 */
export function ServicesList({
  services,
  headingLevel = "h3",
}: {
  services: Service[];
  headingLevel?: "h2" | "h3";
}) {
  const [open, setOpen] = useState<string | null>(null);
  const base = useId();
  const Heading = headingLevel;
  if (!services.length) return null;

  return (
    <ul
      className="flex flex-col gap-3 md:gap-0 md:border-t md:border-rule"
      onPointerLeave={() => setOpen(null)}
    >
      {services.map((s, i) => {
        const isOpen = open === s.slug;
        const panel = `${base}-${s.slug}`;
        const beazify = s.poweredByBeazify;
        return (
          <li
            key={s.slug}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(s.slug)}
            className={cn(
              "overflow-hidden rounded-surface transition-colors duration-500 md:border-b md:border-rule",
              beazify
                ? "bg-beazify-mist text-beazify-ink md:my-4 md:rounded-card"
                : "bg-surface md:bg-transparent",
            )}
          >
            <Heading className="font-sans text-body font-normal">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panel}
                onClick={() => setOpen(isOpen ? null : s.slug)}
                className={cn(
                  "flex w-full pressable items-center gap-4 px-5 py-6 text-left md:gap-8 md:py-10 [&:active]:scale-100",
                  beazify && "md:px-8",
                )}
              >
                <span
                  className={cn("w-8 shrink-0 label-mono", beazify ? "text-beazify-ink/70" : "text-muted")}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex flex-1 flex-col gap-1 md:flex-row md:items-baseline md:gap-8">
                  <span className="font-display text-h2 leading-none">
                    {beazify ? (
                      <>
                        Make, <em className="text-muted not-italic">with Beazify</em>
                      </>
                    ) : (
                      s.title.split(/[ &,]/)[0]
                    )}
                  </span>
                  <span
                    className={cn("text-small md:text-body", beazify ? "text-beazify-ink/70" : "text-muted")}
                  >
                    {s.promise}
                  </span>
                </span>
                {beazify && <BeazifyDots className="hidden md:inline-flex" />}
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-11 shrink-0 place-items-center rounded-pill border transition-transform duration-500 ease-out-expo",
                    isOpen && "rotate-45",
                    beazify ? "border-beazify-ink/20" : "border-rule",
                  )}
                >
                  +
                </span>
              </button>
            </Heading>
            <div
              id={panel}
              role="region"
              aria-label={s.title}
              hidden={!isOpen}
              className="px-5 pb-8 md:px-0 md:pl-[4.5rem]"
            >
              <div className={cn("grid gap-6 md:grid-cols-12 md:gap-(--gutter)", beazify && "md:pr-8")}>
                <ul className="flex flex-col gap-2 md:col-span-5">
                  {s.deliverables.map((d) => (
                    <li key={d} className="flex items-center gap-3 text-body">
                      <span
                        aria-hidden="true"
                        className={cn("size-1 rounded-full", beazify ? "bg-beazify-magenta" : "bg-signal")}
                      />
                      {d}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-col justify-between gap-4 md:col-span-3">
                  {s.timeline && (
                    <p className="text-small">
                      <span
                        className={cn("block label-mono", beazify ? "text-beazify-ink/70" : "text-muted")}
                      >
                        Typical timeline
                      </span>
                      {s.timeline}
                    </p>
                  )}
                  <Link
                    href={`/services/${s.slug}`}
                    className="inline-flex min-h-11 items-center gap-2 text-body font-medium underline underline-offset-4"
                  >
                    Explore {beazify ? "Make" : s.title.split(/[ &,]/)[0]} <span aria-hidden="true">→</span>
                  </Link>
                </div>
                <div className="relative hidden aspect-[4/3] overflow-hidden rounded-card md:col-span-4 md:block">
                  {SERVICE_IMAGE[s.slug] ? (
                    <Picture image={SERVICE_IMAGE[s.slug]!} sizes="(min-width: 768px) 30vw, 1px" />
                  ) : (
                    <Artwork art={{ seed: `svc-${s.slug}`, tone: TONE[s.slug] ?? "signal" }} />
                  )}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

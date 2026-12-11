import Link from "next/link";
import { ViewTransition } from "react";
import { MediaFill } from "@/components/media/Media";
import { DISCIPLINE_LABEL } from "@/lib/content/labels";
import type { WorkCard as WorkCardT } from "@/lib/content/types";
import { cn } from "@/lib/utils/cn";

/**
 * Work card (brief §4.6). Media morphs into the case study hero on click
 * (shared-element view transition). Shows client, disciplines and one result.
 */
export function WorkCard({
  work,
  sizes = "(min-width: 1024px) 60vw, 100vw",
  aspect = "aspect-[4/3]",
  priority,
  headingLevel = "h3",
  className,
}: {
  work: WorkCardT;
  sizes?: string;
  aspect?: string;
  priority?: boolean;
  headingLevel?: "h2" | "h3";
  className?: string;
}) {
  const Heading = headingLevel;
  return (
    <article className={cn("group relative flex flex-col gap-5", className)}>
      <div className={cn("relative overflow-hidden rounded-surface bg-surface", aspect)} data-cursor="View">
        <ViewTransition name={`work-${work.slug}`} share="morph" default="none">
          <div className="absolute inset-0 transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.035]">
            {/* Oversized by the parallax range so the drift never shows an edge. */}
            <div className="parallax absolute inset-0">
              <MediaFill media={work.media} sizes={sizes} priority={priority} />
            </div>
          </div>
        </ViewTransition>
        {work.headlineResult && (
          <div className="absolute bottom-3 left-3 flex max-w-[calc(100%-1.5rem)] items-baseline gap-2 rounded-pill material px-4 py-2 md:bottom-5 md:left-5">
            <span className="font-display text-body font-medium">{work.headlineResult.value}</span>
            <span className="truncate text-small text-muted">{work.headlineResult.label}</span>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-3">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 label-mono text-muted">
          <span>{work.client}</span>
          {work.year && <span aria-hidden="true">·</span>}
          {work.year && <span>{work.year}</span>}
        </p>
        <Heading className="max-w-2xl text-h3">
          <Link href={`/work/${work.slug}`} className="after:absolute after:inset-0 after:content-['']">
            {work.title}
          </Link>
        </Heading>
        <ul className="flex flex-wrap gap-2" aria-label="Disciplines">
          {work.disciplines.map((d) => (
            <li key={d} className="rounded-pill border border-rule px-3 py-1 text-small text-muted">
              {DISCIPLINE_LABEL[d] ?? d}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

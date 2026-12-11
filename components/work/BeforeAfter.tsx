"use client";

import { useId, useState } from "react";
import { Picture } from "@/components/media/Media";
import type { Img } from "@/lib/content/types";

/** Before/after slider. A real range input underneath, so it's keyboard and screen-reader operable. */
export function BeforeAfter({ before, after, caption }: { before: Img; after: Img; caption?: string }) {
  const [pos, setPos] = useState(50);
  const id = useId();
  return (
    <figure className="flex flex-col gap-3">
      <div
        className="relative aspect-[16/10] overflow-hidden rounded-surface bg-surface select-none"
        data-cursor="Drag"
      >
        <Picture image={after} sizes="(min-width: 1024px) 80vw, 100vw" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Picture image={before} sizes="(min-width: 1024px) 80vw, 100vw" />
        </div>
        <div aria-hidden="true" className="absolute inset-y-0 w-px bg-paper" style={{ left: `${pos}%` }}>
          <span className="absolute top-1/2 left-1/2 grid size-11 -translate-1/2 place-items-center rounded-full bg-paper text-ink shadow-lg">
            ↔
          </span>
        </div>
        <span className="absolute top-4 left-4 rounded-pill bg-ink/70 px-3 py-1 label-mono text-paper">
          Before
        </span>
        <span className="absolute top-4 right-4 rounded-pill bg-ink/70 px-3 py-1 label-mono text-paper">
          After
        </span>
        <label htmlFor={id} className="sr-only">
          Compare before and after
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-valuetext={`${pos}% before`}
          className="absolute inset-0 size-full cursor-ew-resize opacity-0"
        />
      </div>
      {caption && <figcaption className="text-small text-muted">{caption}</figcaption>}
    </figure>
  );
}

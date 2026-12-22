import { Reveal } from "@/components/motion/Reveal";
import { MediaFill, Picture } from "@/components/media/Media";
import type { Img, SolutionBlock } from "@/lib/content/types";
import { cn } from "@/lib/utils/cn";
import { BeforeAfter } from "./BeforeAfter";

function Frame({
  image,
  className,
  sizes = "(min-width: 1024px) 80vw, 100vw",
}: {
  image: Img;
  className?: string;
  sizes?: string;
}) {
  return (
    <figure className="flex flex-col gap-3">
      <div className={cn("relative overflow-hidden rounded-surface bg-surface", className)}>
        <Picture image={image} sizes={sizes} />
      </div>
    </figure>
  );
}

function Phone({ image }: { image: Img }) {
  return (
    <div className="w-full max-w-[18rem] rounded-[2.5rem] border border-white/15 bg-ink p-2 shadow-2xl">
      <div className="relative aspect-[9/19.5] overflow-hidden rounded-[2rem] bg-surface">
        <Picture image={image} sizes="288px" />
      </div>
    </div>
  );
}

function Laptop({ image }: { image: Img }) {
  return (
    <div className="w-full">
      <div className="rounded-t-[1rem] border border-white/15 bg-ink p-2 pb-0">
        <div className="relative aspect-[16/10] overflow-hidden rounded-t-[0.6rem] bg-surface">
          <Picture image={image} sizes="(min-width: 1024px) 70vw, 100vw" />
        </div>
      </div>
      <div className="mx-[-4%] h-3 rounded-b-[1rem] bg-[#2a2a2e]" />
    </div>
  );
}

/** Case study solution blocks (brief §9.2). */
export function CaseStudyBlocks({ blocks }: { blocks: SolutionBlock[] }) {
  return (
    <div className="flex flex-col gap-16 md:gap-28">
      {blocks.map((b) => {
        switch (b._type) {
          case "imageBlock":
            return (
              <Reveal
                key={b._key}
                className={cn(
                  b.width === "full" ? "md:-mx-(--margin)" : b.width === "inset" ? "md:mx-auto md:w-2/3" : "",
                )}
              >
                <Frame
                  image={b.image}
                  className={cn("aspect-[4/3] md:aspect-[16/9]", b.width === "full" && "md:rounded-none")}
                  sizes="100vw"
                />
                {b.image.alt && b.image.source && <p className="mt-3 text-small text-muted">{b.image.alt}</p>}
              </Reveal>
            );
          case "imagePair":
            return (
              <Reveal key={b._key} className="grid gap-(--gutter) md:grid-cols-2">
                <Frame image={b.left} className="aspect-[4/5]" sizes="(min-width: 768px) 45vw, 100vw" />
                <Frame
                  image={b.right}
                  className="aspect-[4/5] md:mt-24"
                  sizes="(min-width: 768px) 45vw, 100vw"
                />
              </Reveal>
            );
          case "videoBlock":
            return (
              <Reveal key={b._key}>
                <figure className="flex flex-col gap-3">
                  <div
                    className="relative aspect-[16/9] overflow-hidden rounded-surface bg-surface"
                    data-cursor="Play"
                  >
                    <MediaFill media={b.media} sizes="100vw" />
                  </div>
                  {b.caption && <figcaption className="text-small text-muted">{b.caption}</figcaption>}
                </figure>
              </Reveal>
            );
          case "deviceMockup":
            return (
              <Reveal key={b._key}>
                <figure className="flex flex-col gap-6 rounded-surface bg-surface px-5 py-10 md:p-16">
                  <div
                    className={cn(
                      "flex items-end gap-4 md:gap-10",
                      // Phones scroll sideways on small screens, so they start at the left edge (a centred
                      // overflow cannot be scrolled to); pt gives room for the raised middle phone.
                      b.device === "phone"
                        ? "scrollbar-none justify-start overflow-x-auto md:justify-center md:pt-10"
                        : "justify-center",
                    )}
                    tabIndex={b.device === "phone" ? 0 : undefined}
                    role={b.device === "phone" ? "group" : undefined}
                    aria-label={b.device === "phone" ? "App screens, scroll sideways" : undefined}
                  >
                    {b.screens.map((s, i) =>
                      b.device === "phone" ? (
                        <div
                          key={i}
                          className={cn(
                            "w-[60%] shrink-0 md:w-auto md:flex-1",
                            i === 1 && "md:-translate-y-10",
                          )}
                        >
                          <Phone image={s} />
                        </div>
                      ) : (
                        <Laptop key={i} image={s} />
                      ),
                    )}
                  </div>
                  {b.caption && (
                    <figcaption className="text-center text-small text-muted">{b.caption}</figcaption>
                  )}
                </figure>
              </Reveal>
            );
          case "beforeAfter":
            return (
              <Reveal key={b._key}>
                <BeforeAfter before={b.before} after={b.after} caption={b.caption} />
              </Reveal>
            );
          case "quoteBlock":
            return (
              <Reveal key={b._key}>
                <figure className="mx-auto flex max-w-4xl flex-col gap-6">
                  <blockquote className="font-display text-h2">
                    <p>
                      <span aria-hidden="true" className="text-signal">
                        &ldquo;
                      </span>
                      {b.quote}
                      <span aria-hidden="true" className="text-signal">
                        &rdquo;
                      </span>
                    </p>
                  </blockquote>
                  {b.attribution && (
                    <figcaption className="label-mono text-muted">{b.attribution}</figcaption>
                  )}
                </figure>
              </Reveal>
            );
          case "textBlock":
            return (
              <Reveal key={b._key} className="grid gap-6 md:grid-cols-12 md:gap-(--gutter)">
                {b.heading && <h3 className="text-h3 md:col-span-4">{b.heading}</h3>}
                <div className="flex flex-col gap-4 text-lead text-muted md:col-span-7 md:col-start-6">
                  {b.body.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </Reveal>
            );
        }
      })}
    </div>
  );
}

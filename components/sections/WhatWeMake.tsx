import Link from "next/link";
import { BeazifyDots } from "@/components/layout/BeazifyDots";
import { Picture } from "@/components/media/Media";
import { Reveal } from "@/components/motion/Reveal";
import { SignalOrb } from "@/components/os/SignalOrb";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SERVICE_IMAGE } from "@/lib/content/service-images";
import type { Service, ServiceSlug } from "@/lib/content/types";
import { cn } from "@/lib/utils/cn";

/** Bento layout per service: big tiles for the work people come for, AI as a dark band. */
const LAYOUT: Record<ServiceSlug, string> = {
  brand: "lg:col-span-7",
  digital: "lg:col-span-5",
  make: "lg:col-span-5",
  growth: "lg:col-span-7",
  ai: "lg:col-span-12",
};
const ORDER: ServiceSlug[] = ["brand", "digital", "make", "growth", "ai"];

/** "What we make" (home): Apple-style tiles, one per service, each with real work. */
export function WhatWeMake({ services }: { services: Service[] }) {
  if (!services.length) return null;
  const list = ORDER.flatMap((slug) => services.filter((s) => s.slug === slug));
  return (
    <section aria-labelledby="what-we-make" className="py-section">
      <SectionHeader
        id="what-we-make"
        label="What we make"
        title={
          <>
            One team, from the first idea <em className="text-muted not-italic">to the finished thing.</em>
          </>
        }
      />
      <ul className="container-site mt-12 grid grid-cols-1 gap-4 md:mt-16 md:grid-cols-2 lg:grid-cols-12 lg:gap-5">
        {list.map((s, i) => {
          const image = SERVICE_IMAGE[s.slug];
          const dark = s.slug === "ai";
          return (
            <Reveal
              as="li"
              key={s.slug}
              delay={(i % 2) * 80}
              className={cn(LAYOUT[s.slug], s.slug === "ai" && "md:col-span-2")}
            >
              <article
                className={cn(
                  "group relative flex h-full flex-col overflow-hidden rounded-card",
                  dark ? "theme-ink md:flex-row md:items-center" : "bg-surface",
                )}
              >
                <div className={cn("relative z-10 flex flex-col gap-3 p-7 md:p-10", dark && "md:w-2/3")}>
                  <p className="flex items-center gap-2 label-mono text-muted">
                    {s.title}
                    {s.poweredByBeazify && <BeazifyDots />}
                  </p>
                  <h3 className="max-w-xl text-h3">{s.promise}</h3>
                  <p className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-body">
                    <Link
                      href={`/services/${s.slug}`}
                      className="font-medium text-accent after:absolute after:inset-0 after:content-[''] hover:underline"
                    >
                      Learn more <span aria-hidden="true">›</span>
                    </Link>
                  </p>
                </div>
                {image ? (
                  <div className="relative mt-auto aspect-[16/10] w-full transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.02]">
                    <Picture
                      // The card is the backdrop here, so staged work floats on it without its scene.
                      image={{ ...image, backdrop: "none", scene: undefined }}
                      sizes="(min-width: 1024px) 55vw, (min-width: 768px) 50vw, 100vw"
                    />
                  </div>
                ) : (
                  <div className="relative grid h-56 place-items-center md:h-auto md:flex-1 md:self-stretch">
                    <SignalOrb size={140} state="answering" />
                  </div>
                )}
              </article>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}

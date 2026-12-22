import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTransition } from "@/components/motion/PageTransition";
import { IconMorph } from "@/components/morph/IconMorph";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Button } from "@/components/ui/Button";
import { WorkCard } from "@/components/work/WorkCard";
import { WorkIndex } from "@/components/work/WorkIndex";
import { getWork } from "@/lib/content";
import { breadcrumbs, JsonLd } from "@/lib/seo/JsonLd";
import { START_HREF } from "@/lib/site";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Case studies in brand, web, apps, AI, campaigns and merchandise from Beazyn, a brand and technology studio in Lagos.",
  alternates: { canonical: "/work" },
};

export default async function WorkPage() {
  const work = await getWork();
  return (
    <PageTransition>
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: "Work", path: "/work" },
        ])}
      />
      <div className="pt-[calc(var(--safe-top)+7rem)] md:pt-40">
        <SectionHeader
          as="h1"
          label={`Work · ${work.length} ${work.length === 1 ? "project" : "projects"}`}
          title={
            <>
              Things we&apos;ve made <em className="text-muted not-italic">real.</em>
            </>
          }
          aside={<IconMorph icons={["grid", "brand", "digital", "make"]} className="mx-auto w-52 lg:w-64" />}
        />
        <div className="mt-12 md:mt-20">
          {work.length ? (
            // Filters read the URL on the client; the full grid renders until they hydrate.
            <Suspense
              fallback={
                <ul className="grid-site gap-y-14">
                  {work.map((w, idx) => (
                    <li key={w.slug} className="col-span-full md:col-span-3 lg:col-span-6">
                      <WorkCard
                        work={w}
                        headingLevel="h2"
                        priority={idx === 0}
                        sizes="(min-width: 768px) 50vw, 100vw"
                      />
                    </li>
                  ))}
                </ul>
              }
            >
              <WorkIndex work={work} />
            </Suspense>
          ) : (
            <p className="container-site text-lead text-muted">
              Case studies are being written up. In the meantime, we&apos;re happy to walk you through recent
              work on a call.
            </p>
          )}
        </div>
        <section
          aria-label="Next step"
          className="container-site mt-section flex flex-col items-start gap-6 border-t border-rule pt-12 md:flex-row md:items-center md:justify-between"
        >
          <p className="text-h3">Want results like these?</p>
          <Button href={START_HREF} size="lg">
            Start a project
          </Button>
        </section>
      </div>
    </PageTransition>
  );
}

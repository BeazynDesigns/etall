import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageTransition } from "@/components/motion/PageTransition";
import { SparkResults } from "@/components/spark/SparkResults";
import { Button } from "@/components/ui/Button";
import { getSpark } from "@/lib/ai/spark-store";
import { START_HREF } from "@/lib/site";

/** Share ids are created at runtime; "_" satisfies Cache Components and renders the 404. Real ids render on demand. */
export function generateStaticParams() {
  return [{ id: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/spark/[id]">): Promise<Metadata> {
  const { id } = await params;
  const s = await getSpark(id);
  return s
    ? {
        title: `${s.input.name} · Brand Spark`,
        description: `Three AI-explored brand directions for ${s.input.name}, made with Beazyn's Brand Spark.`,
        robots: { index: false },
      }
    : { robots: { index: false } };
}

async function SparkView({ params }: { params: PageProps<"/spark/[id]">["params"] }) {
  const { id } = await params;
  const s = await getSpark(id);
  if (!s) notFound();
  return (
    <>
      <h1 className="mb-10 text-h1">
        {s.input.name}, <em className="text-muted not-italic">three ways.</em>
      </h1>
      <SparkResults result={s} />
      <div className="mt-12 flex flex-wrap gap-3">
        <Button href={`${START_HREF}?service=brand`} size="lg">
          Develop it with Beazyn
        </Button>
        <Button href="/services/brand" variant="ghost" size="lg">
          Make your own spark
        </Button>
      </div>
    </>
  );
}

/** Shareable Brand Spark result (brief §6.3). */
export default function SparkPage(props: PageProps<"/spark/[id]">) {
  return (
    <PageTransition>
      <section className="container-site pt-[calc(var(--safe-top)+7rem)] pb-section md:pt-40">
        <p className="mb-4 label-mono text-muted">Brand Spark · shared result</p>
        <Suspense fallback={<div className="h-96 rounded-card bg-surface" />}>
          <SparkView params={props.params} />
        </Suspense>
      </section>
    </PageTransition>
  );
}

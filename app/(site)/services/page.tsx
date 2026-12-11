import type { Metadata } from "next";
import Link from "next/link";
import { BeazifyDots } from "@/components/layout/BeazifyDots";
import { PageTransition } from "@/components/motion/PageTransition";
import { Reveal } from "@/components/motion/Reveal";
import { FaqList } from "@/components/page/FaqList";
import { NextStep } from "@/components/page/NextStep";
import { PageHeader } from "@/components/page/PageHeader";
import { getGeneralFaqs, getServices } from "@/lib/content";
import { breadcrumbs, JsonLd } from "@/lib/seo/JsonLd";
import { START_HREF } from "@/lib/site";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Brand strategy and identity, websites and apps, AI products, campaigns, and print and merchandise with Beazify. One studio in Lagos.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const [services, faqs] = await Promise.all([getServices(), getGeneralFaqs()]);
  return (
    <PageTransition>
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ])}
      />
      <PageHeader
        label="Services"
        title={
          <>
            Design who you are. Build what you ship. Make what people{" "}
            <em className="text-muted not-italic">hold.</em>
          </>
        }
        lead="Five services, one team. Start with the one you need; we carry the same idea into the rest."
      />
      {services.length > 0 ? (
        <ol className="container-site flex flex-col gap-3 md:gap-0 md:border-t md:border-rule">
          {services.map((s, i) => (
            <li key={s.slug}>
              <Reveal>
                <Link
                  href={`/services/${s.slug}`}
                  className={cn(
                    "group grid pressable gap-6 rounded-surface p-5 md:grid-cols-12 md:gap-(--gutter) md:border-b md:border-rule md:px-0 md:py-14 [&:active]:md:scale-100",
                    s.poweredByBeazify
                      ? "bg-beazify-mist text-beazify-ink md:my-6 md:rounded-card md:border-0 md:px-10"
                      : "bg-surface md:bg-transparent",
                  )}
                >
                  <span
                    className={cn(
                      "label-mono md:col-span-1",
                      s.poweredByBeazify ? "text-beazify-ink/70" : "text-muted",
                    )}
                  >
                    0{i + 1}
                  </span>
                  <span className="flex flex-col gap-3 md:col-span-5">
                    <span className="flex items-center gap-3 font-display text-h2 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-8">
                      {s.title}
                      {s.poweredByBeazify && <BeazifyDots />}
                    </span>
                    <span
                      className={cn("text-lead", s.poweredByBeazify ? "text-beazify-ink/70" : "text-muted")}
                    >
                      {s.promise}
                    </span>
                  </span>
                  <ul className="flex flex-col gap-1.5 text-body md:col-span-4">
                    {s.deliverables.slice(0, 5).map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                  <span className="flex flex-col gap-1 text-small md:col-span-2 md:text-right">
                    {s.timeline && <span>{s.timeline}</span>}
                    <span className={s.poweredByBeazify ? "text-beazify-ink/70" : "text-muted"}>
                      Fixed quote before we start
                    </span>
                    <span
                      aria-hidden="true"
                      className="mt-2 text-h3 transition-transform group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ol>
      ) : (
        <p className="container-site text-lead text-muted">
          Service details are on their way. Tell us what you need and we&apos;ll scope it with you.
        </p>
      )}
      <FaqList faqs={faqs} />
      <NextStep
        title="Not sure which you need? Describe the problem and we'll recommend the scope."
        href={START_HREF}
        cta="Start a project"
      />
    </PageTransition>
  );
}

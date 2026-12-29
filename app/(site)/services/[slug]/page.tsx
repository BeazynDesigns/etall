import { formatNaira } from "@/lib/content/labels";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gifting, ProductGrid, TwoPaths } from "@/components/make/BeazifyModules";
import { PageTransition } from "@/components/motion/PageTransition";
import { Reveal } from "@/components/motion/Reveal";
import { FaqList } from "@/components/page/FaqList";
import { AppsSection } from "@/components/sections/AppsSection";
import { NextStep } from "@/components/page/NextStep";
import { PageHeader } from "@/components/page/PageHeader";
import { ProcessSteps } from "@/components/page/ProcessSteps";
import { Button } from "@/components/ui/Button";
import { WorkCard } from "@/components/work/WorkCard";
import { BrandSpark } from "@/components/spark/BrandSpark";
import { getBeazifyProducts, getService } from "@/lib/content";
import { getSettings } from "@/lib/content/settings";
import { SERVICE_SLUGS } from "@/lib/sanity/constants";
import { breadcrumbs, JsonLd, SITE_URL } from "@/lib/seo/JsonLd";
import { metaDescription } from "@/lib/seo/meta";
import { START_HREF } from "@/lib/site";

export function generateStaticParams() {
  return SERVICE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = await getService(slug);
  if (!s) return {};
  return {
    title: s.seo?.title ?? s.title,
    description: metaDescription(
      s.seo?.description ?? s.promise,
      `${s.title} from Beazyn, a brand and technology studio in Lagos.`,
    ),
    alternates: { canonical: `/services/${slug}` },
  };
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const [s, settings] = await Promise.all([getService(slug), getSettings()]);
  if (!s) notFound();
  const products = s.poweredByBeazify ? await getBeazifyProducts() : [];
  const startHref = `${START_HREF}?service=${s.slug}`;

  return (
    <PageTransition>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: s.title,
            description: s.promise,
            serviceType: s.title,
            provider: { "@type": "Organization", name: "Beazyn", url: SITE_URL },
            areaServed: "Nigeria",
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
            { name: s.title, path: `/services/${slug}` },
          ]),
        ]}
      />
      <PageHeader
        label={s.poweredByBeazify ? "Services · powered by Beazify" : "Services"}
        title={s.title}
        lead={s.promise}
      >
        <Button href={startHref} size="lg">
          Start a {s.poweredByBeazify ? "make" : s.slug} project
        </Button>
        <Button href="/services" variant="ghost" size="lg">
          All services
        </Button>
      </PageHeader>

      <section aria-label="At a glance" className="grid-site gap-y-6 border-y border-rule py-8">
        {s.startingPrice && (
          <p className="col-span-2 md:col-span-2 lg:col-span-3">
            <span className="block label-mono text-muted">Starts from</span>
            {formatNaira(s.startingPrice)}
          </p>
        )}
        {s.timeline && (
          <p className="col-span-2 md:col-span-2 lg:col-span-3">
            <span className="block label-mono text-muted">Typical timeline</span>
            {s.timeline}
          </p>
        )}
        <p className="col-span-full text-muted md:col-span-2 lg:col-span-6">
          Every project gets a fixed quote after a short call. You approve the scope and price before work
          starts.
        </p>
      </section>

      {s.problem.length > 0 && (
        <section aria-labelledby="problem" className="grid-site gap-y-6 py-section">
          <h2 id="problem" className="col-span-full text-h2 lg:col-span-4">
            The problem
          </h2>
          <div className="col-span-full flex flex-col gap-4 text-lead text-muted lg:col-span-7 lg:col-start-6">
            {s.problem.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="included" className="grid-site gap-y-8 py-section">
        <h2 id="included" className="col-span-full text-h2 lg:col-span-4">
          What&apos;s included
        </h2>
        <ul className="col-span-full grid gap-3 md:grid-cols-2 lg:col-span-8">
          {s.deliverables.map((d, i) => (
            <li key={d}>
              <Reveal
                delay={i * 60}
                className="flex h-full items-center gap-4 rounded-surface bg-surface p-5 md:rounded-card"
              >
                <span aria-hidden="true" className="label-mono text-muted">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-body">{d}</span>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      {s.poweredByBeazify && <TwoPaths settings={settings} content="services-make" />}
      {s.poweredByBeazify && <ProductGrid products={products} settings={settings} content="services-make" />}
      {s.poweredByBeazify && <Gifting />}

      {s.slug === "brand" && <BrandSpark />}
      {slug === "digital" && <AppsSection label="Recent apps" />}
      <ProcessSteps steps={s.processSteps} />

      {s.work.length > 0 && (
        <section aria-labelledby="related-work" className="py-section">
          <div className="container-site flex items-end justify-between gap-4">
            <h2 id="related-work" className="text-h2">
              Related work
            </h2>
            <Link href="/work" className="text-small underline underline-offset-4">
              All work
            </Link>
          </div>
          <ul className="grid-site mt-12 gap-y-14">
            {s.work.map((w) => (
              <li key={w.slug} className="col-span-full md:col-span-3 lg:col-span-4">
                <WorkCard work={w} sizes="(min-width: 1024px) 33vw, 100vw" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <FaqList faqs={s.faqs} />
      <NextStep
        title={`Ready to talk ${s.poweredByBeazify ? "print and merch" : s.title.toLowerCase()}?`}
        href={startHref}
        cta="Start a project"
        secondary={{ href: "/work", label: "See the work" }}
      />
    </PageTransition>
  );
}
